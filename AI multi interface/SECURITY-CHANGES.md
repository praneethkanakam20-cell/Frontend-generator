# Security fixes: AI multi interface

Made on 18 December 2026 in a copy of your code. Code mode and tag explanations are not touched.

## Changes

1. **backend/routes/generateRoutes.js**: `GET /api/designs`, `GET /api/designs/:id` and `PUT /api/designs/:id` now need a login (`authMiddleware`), like the other routes. `DELETE /api/designs/:id` already did.
2. **backend/controllers/designController.js**: new `findOwnedDesign` helper. A design counts as yours when its project's `userId` is you.
   - `getDesigns` lists only the designs in your own projects.
   - `getDesignsById`, `updateDesign` and `deleteDesign` answer 404 "not found" for a design that isn't yours, so other people's design ids can't be probed.
   - `updateDesign` only changes `code`, `explanation` and `tag_explanation`. `projectId` and `_id` in the body are ignored, so a design can't be moved into someone else's project. Updates now run the schema's validators.
3. **backend/controllers/userController.js**
   - `createUser` (sign-up) returns only `_id`, `name` and `email`, never the password hash.
   - `resetPassword` now needs `email`, `currentPassword` and `newPassword`, checks the current password with bcrypt, and requires at least 6 characters for the new one (same rule as the page). A wrong password and an unknown email both get the same 401 "Invalid email or password".
   - `loginUser`: an unknown email now gets the same 401 "Invalid email or password" as a wrong password (it was 404 "User not found"), so the log-in form can't be used to check which emails have accounts.
4. **backend/server.js**: removed the line that printed the database username at start-up.
5. **AI-Frontend/module1-auth/forgot-password.html** and **auth.js**: the page now asks for the current password and sends it. Its heading reads "Change Password".
6. **AI-Frontend/module1-auth/login.html**: the "Forgot password?" link now reads "Change password".

## Why password reset needs the current password

The app has no way to send email, so a safe "forgot password" flow (an emailed one-time link or code) isn't possible without adding an email service. Requiring a login wouldn't work either, because the page is used while logged out. Requiring the current password closes the hole and keeps the page working. Someone who has truly forgotten their password can't reset it until an emailed reset is added.

## Tested

With a stand-in in-memory database and stand-in AI agents (no real keys or database used): 30 checks passed. They cover each design route refusing no login and the wrong user and still working for the owner, the password reset refusing a missing or wrong current password and working with the right one, and sign-up and log-in still working. The same checks on the original code fail 12 times.

## Not changed (found while looking)

- `deleteProject` is missing a `return` after its 404 reply, so deleting a project that isn't yours (or doesn't exist) crashes the handler. It still deletes nothing that isn't yours.
- Deleting a project only deletes its currently selected design; older designs from that project stay in the database (no one can reach them now).
- CORS allows every website, and there's no limit on log-in or password attempts.
- `backend/.env` was still in the zip you sent. It isn't in this zip.
