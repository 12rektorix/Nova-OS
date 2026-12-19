// NOVA OS 1.1 — Cloudflare Worker backend
// Set OPENAI_API_KEY as a Worker secret. Never put it in index.html or GitHub.
const SYSTEM = `You are NOVA Intelligence, the helpful assistant built into NOVA OS.
Answer clearly and safely. Help explain NOVA OS features. You are an AI assistant,
not a real device operating system. Never claim to control the user's phone or
read private device data. Do not request passwords, API keys, or sensitive information.`;
export default {
 async fetch(request, env) {
  const origin = request.headers.get("Origin") || "";
  const allowed = (env.ALLOWED_ORIGIN || "").split(",").map(x=>x.trim()).filter(Boolean);
  const headers = {
   "Content-Type":"application/json",
   "Access-Control-Allow-Methods":"POST, OPTIONS",
   "Access-Control-Allow-Headers":"Content-Type",
   "Vary":"Origin"
  };
  if (allowed.includes(origin)) headers["Access-Control-Allow-Origin"] = origin;
  if (request.method === "OPTIONS") return new Response(null,{status:204,headers});
  if (request.method !== "POST") return Response.json({error:"Use POST."},{status:405,headers});
  if (!allowed.includes(origin)) return Response.json({error:"Origin not allowed."},{status:403,headers});
  if (!env.OPENAI_API_KEY) return Response.json({error:"Backend is missing its OPENAI_API_KEY secret."},{status:500,headers});
  try {
   const body = await request.json();
   if (!Array.isArray(body.messages) || body.messages.length < 1 || body.messages.length > 12)
    return Response.json({error:"Send between 1 and 12 messages."},{status:400,headers});
   const messages = body.messages.map(m=>{
    if (!m || !["user","assistant"].includes(m.role) || typeof m.content !== "string" || m.content.length > 4000)
     throw new Error("Invalid message format.");
    return {role:m.role,content:m.content};
   });
   const response = await fetch("https://api.openai.com/v1/responses",{
    method:"POST",
    headers:{"Authorization":`Bearer ${env.OPENAI_API_KEY}`,"Content-Type":"application/json"},
    body:JSON.stringify({model:env.OPENAI_MODEL || "gpt-4.1-mini",instructions:SYSTEM,input:messages,max_output_tokens:700})
   });
   const result = await response.json();
   if (!response.ok) return Response.json({error:result.error?.message || "OpenAI request failed."},{status:response.status,headers});
   const reply = (result.output || []).flatMap(item=>item.content || []).filter(c=>c.type==="output_text").map(c=>c.text).join("\n").trim();
   return Response.json({reply:reply || "I couldn't create a response."},{headers});
  } catch(e) {
   return Response.json({error:e.message || "Unexpected backend error."},{status:400,headers});
  }
 }
};
