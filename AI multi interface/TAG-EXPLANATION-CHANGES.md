# Tag explanation fix: AI multi interface

Made on 18 December 2026, on top of the copy with the security fixes and the Code mode fix (both unchanged).

## What was wrong

The tag agent (`backend/agents/tagAgent.js`) asks the AI for three lists, `html`, `css` and `javascript`, each item shaped `{ tag, explanation }`, and returned them as they came. The design model (`backend/models/design.js`) stores tag explanations as `tag_explanation.tags`, a list of `{ name, explanation }`, and the pages (`history-design.js`, `code.js`) read that same `tags` list. Mongoose drops keys that aren't in the schema, so every design saved with `tag_explanation: { tags: [] }` and the pages showed "No tag explanations available."

## Change

**backend/agents/tagAgent.js** (the only file changed): after checking the AI's answer, the agent now turns the three lists into one `tags` list of `{ name, explanation }`, in HTML, CSS, JavaScript order, and returns `{ tags }`. The schema and the pages already expect that shape, so they are unchanged.

- Items with an empty or missing name or explanation are skipped, because the schema marks both as required and one bad item would otherwise make the whole design fail to save.
- An item that uses `name` in place of `tag` is accepted too.

## Tested

With stand-ins for the AI services and for the database (no real keys, AI or database used), running the real tag agent, `analyzeDesign`, the select-design controller and the design schema, then the real page scripts in a fake browser: 14 checks pass. Tag explanations now save with name and explanation, incomplete AI items no longer break the save, someone else's project still gets 404, and both the history design page and the code page show the saved tags. The same checks on the previous copy fail 7 times, with tags saved as an empty list.

The 21 Code mode checks still pass. The database stand-in follows Mongoose's rules for this schema (unknown keys dropped, required fields checked) but isn't Mongoose itself; mongoose isn't installed here.

## Not changed

- Designs saved before this fix still have empty tag explanations. Selecting the design again in the gallery saves a new design with them.
- The pages list tags without saying whether each is HTML, CSS or JavaScript.
