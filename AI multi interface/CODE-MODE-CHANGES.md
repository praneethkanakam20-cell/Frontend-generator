# Code mode fix: AI multi interface

Made on 18 December 2026, on top of the copy with the security fixes (those are unchanged). Tag explanations are not touched.

## What was wrong

1. In Code mode the page sends `prompt: ""` along with your code. The request check (`validateGenerate.js`) rejected any empty prompt with 400 "Prompt cannot be empty", so Code mode always failed with that alert.
2. Even past the check, `generateFlow.js` called `codeAgent(prompt)` and never passed the code, so the AI never saw it.

## Changes

1. **backend/middleware/validateGenerate.js**
   - An empty or blank prompt, and code with no html, css or js text, now count as "not given". So Code mode (empty prompt + code) and Prompt mode (prompt + empty `{}` code) both pass.
   - Still answers 400 when there is no project id, when both prompt and code are empty ("Prompt or code is required"), when the prompt isn't text, or when code isn't an object (a list is refused too).
   - New: code's `html`, `css` and `js` must be text (400 "Code must be text").
   - Passes the cleaned prompt and code on, so Prompt mode's empty `{}` code no longer looks like real code to the AI.
2. **backend/orchestrator/generateFlow.js**: `codeAgent(prompt, code)` now gets the code. The agent already had the prompt-only, code-only and prompt-plus-code cases written.

No frontend change was needed: the page already sends the pasted code as `code.html`.

## Tested

With stand-ins for Gemini and the database (no real keys, database or AI used), running the real page script `generate.js` against a local server with the real check, controllers, generation step and code agent: 21 checks pass. Code mode now reaches the gallery with three designs and the pasted code is in what the AI receives; Prompt mode still works; prompt plus code sends both; bad requests still get 400; someone else's project still gets 404 without calling the AI. The same checks on the security-fix copy fail 11 times, including the "Prompt cannot be empty" alert.

## Not changed (found while looking)

- Code mode puts everything you paste into the HTML field, so the AI is told "No CSS provided" even when the paste has CSS in it. The AI usually copes, but separate boxes, or one "code" field, would be clearer.
- The input box is limited to 2000 characters, which is small for pasting code.
- The code agent asks Gemini for model `gemini-3.8-flash` but its log line says `gemini-3.5-flash`.
