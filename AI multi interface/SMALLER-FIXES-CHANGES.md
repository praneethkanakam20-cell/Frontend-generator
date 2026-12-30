# Smaller fixes: AI multi interface

Made on 18 December 2026, on top of the copy with the security, Code mode and tag explanation fixes (all three unchanged and re-checked).

## Backend

1. **controllers/projectController.js**
   - Deleting a project that doesn't exist or isn't yours now stops after the 404. Before, the handler went on and crashed ("Cannot read properties of null").
   - Deleting a project now deletes every design saved for it, not only the selected one, so older designs no longer stay behind in the database.
   - A badly formed project id (opening or deleting a project) now gets 400 "Invalid project id" in place of a 500.
   - A new project with no name gets 400 "Project name is required" in place of a 500.
2. **controllers/generateController.js**: generating or saving a design with a badly formed or missing project id gets 400 "Invalid project id" in place of a 500 (or a 404 when it was missing).
3. **controllers/userController.js** (sign-up)
   - An email that already has an account gets 409 "An account with this email already exists" in place of a generic 500. The sign-up page already shows the server's message.
   - A missing name, email or password gets 400, and a password under 6 characters gets 400, the same rule the page already uses.
4. **config/checkEnv.js** (new) and **server.js**: at start, the server checks for MONGO_URI, JWT_SECRET, GEMINI_API_KEY, NVIDIA_KIMI_API_KEY and NVIDIA_QWEN_API_KEY. If any is missing or blank it prints which ones and that backend/.env.example lists them, then stops. Before, it crashed with a stack trace from the OpenAI library.
5. **.env.example** (new, in backend/): every setting the code reads, with placeholder values only. Copy it to backend/.env and fill in your own values.
6. **server.js**: requests can now be up to 1 MB (was 100 KB), so long pasted code and large generated designs aren't refused.
7. **agents/codeAgent.js**: the log line now names the model actually used, gemini-3.8-flash (it said gemini-3.5-flash).

## Frontend

8. **AI-Frontend/config.js** (new): the one place for the backend address, still `http://localhost:3000/api`. Login, sign-up, change password, generate, gallery, history and code pages load it before their own script, and auth.js, generate.js, gallery.js, history.js and code.js no longer have their own copies (there were 12 hard-coded addresses across 5 scripts).
9. **module2-generation/generate.js**: Code mode now takes up to 20,000 characters, and the counter shows it. Prompt mode stays at 2,000.

## Tested

No real database, AI or keys were used: MongoDB was an in-memory stand-in (plus MongoDB's duplicate-email error) and the AI agents were stubbed. The start-up checks ran the real server.js with fake values.

- New checks: 65 pass. The same checks on the previous copy fail 24 times.
- Earlier checks on this copy: security 30/30, Code mode 21/21, tag explanations 14/14, real-Mongoose design save 7/7 and edit 3/3.
- The Code mode test's stand-in now gives projects real-looking ids, because bad ids are refused now.

The duplicate-email answer was checked against MongoDB's error code (11000), not a real database.

## Not changed

- Code mode still puts everything you paste into the HTML field, so the AI is told "No CSS provided" even when the paste has CSS. Fixing this means separate boxes on the page or splitting the paste, which is a bigger change.
- CORS still allows every website, and there's no limit on log-in or password attempts.
- Log-in and sign-up match emails exactly as sent. The pages send them in lowercase, so this only matters for someone calling the API directly.
