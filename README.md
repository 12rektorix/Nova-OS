# NOVA OS 1.1 — OpenAI setup

## Files
- `index.html`: NOVA OS web interface.
- `worker.js`: Cloudflare Worker backend. It keeps the OpenAI API key server-side.

## 1. Publish the website
Replace your GitHub repository's `index.html` with the supplied `index.html` and commit it to `main`. Keep GitHub Pages enabled.

## 2. Deploy the backend
1. In Cloudflare, create a Worker (a parent/guardian may need to help with provider accounts or billing).
2. Paste the contents of `worker.js` into the Worker editor and deploy.
3. In Worker Settings → Variables and Secrets, add a secret named `OPENAI_API_KEY` containing your own OpenAI API key.
4. Optional: add a plain-text variable `OPENAI_MODEL` with value `gpt-4.1-mini`.
5. Add a plain-text variable `ALLOWED_ORIGIN` with the exact GitHub Pages origin, for example `https://YOUR-USERNAME.github.io` (no trailing slash). Replace the example with your real origin.
6. Deploy again after setting variables/secrets.

## 3. Connect NOVA
Open the NOVA OS website. In AI connection, enter the Worker URL followed by `/chat`, then tap Save backend URL.

## Security notes
- Never put the OpenAI API key in `index.html`, browser JavaScript, screenshots, or GitHub.
- The Worker checks the requesting website origin, but this is not user authentication. Anyone who can use your public website may be able to use the AI endpoint and generate API usage. Monitor usage and set provider-side limits if available.
- Do not share the Worker URL with the API key. The URL is not a secret; the API key is.
- The OpenAI API is billed separately from a ChatGPT subscription. Check current pricing before enabling it.
