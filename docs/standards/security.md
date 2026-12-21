# Security standards

Scope: authentication, authorization, secrets, HTTP security and Firestore security rules. Rule IDs (`SEC-<n>`) are cited in plans, critiques and reviews. The rules come from the PWCC course: [Authentication and authorization](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/autentificare), [Node.js](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/nodejs) ("Variabilele de mediu") and [Securing the database](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/firebase/securizarea-bazei-de-date), adapted to Firebase Authentication.

## SEC-1. Firebase Authentication holds the credentials

Users sign up and sign in with the Firebase Authentication client SDK in the web app (e-mail and password). The API never receives, stores or logs passwords; it only verifies the ID tokens that Firebase issues.

## SEC-2. Authentication in a middleware

The ID token arrives in `Authorization: Bearer <token>`. An `authenticate` middleware verifies it with the Admin SDK and stores what the API needs in `req.user`. A missing, invalid or expired token gets 401 in the standard error format (`API-4`).

```javascript
const decoded = await getAuth().verifyIdToken(token);
req.user = { uid: decoded.uid, email: decoded.email, role: decoded.role ?? "user" };
```

## SEC-3. Roles are custom claims set only by the server

A role (for example `admin`) is a custom claim set with the Admin SDK by a server-side script, never by the client. The API never trusts a role, an owner id or a user id sent in the request body; the user is the one in `req.user`.

## SEC-4. Authorization after authentication

Authorization rules (roles, ownership of a resource) run after `authenticate` and answer 403 when the user is known but not allowed. A role check is a middleware factory, `requireRole("admin")`. A user changes only the resources they own.

## SEC-5. Every write requires authentication

Every POST, PATCH and DELETE route goes through `authenticate`. Reads may be public only when the scope of a task says so.

## SEC-6. Secrets come from the environment

The path to the service account key comes from `GOOGLE_APPLICATION_CREDENTIALS`; other settings come from environment variables, in development from `.env` (`node --env-file=.env`). `.env` files and key files are in `.gitignore`. The Firebase web configuration (`apiKey`, `projectId`…) identifies the project and is not a secret, but it still comes from `VITE_` variables, not from the code.

## SEC-7. Security headers and rate limiting

`helmet()` on every API response. Write routes that can be abused, such as placing bids, have a rate limit (`express-rate-limit`) that answers 429 in the standard error format.

## SEC-8. CORS only for known origins

In development the web app reaches the API through the Vite proxy, from the same origin. In production, the allowed origin is named explicitly; never `cors()` without options.

## SEC-9. Input is checked against what is allowed

Validation accepts known-good shapes (allow-lists, lengths, formats, ranges) instead of removing "dangerous" characters. Never trust a value only because the client checked it.

## SEC-10. No secrets in logs; dependencies checked

Logs never contain tokens or keys. `npm audit` runs before a release.

## SEC-11. The server enforces authorization; the browser never writes

The Admin SDK bypasses Firestore security rules, so every authorization check stays in the API code. The service account key never reaches a commit or the web app. The web app never writes to Firestore: every create, update and delete goes through the API.

## SEC-12. Security rules deny by default

`firestore.rules` starts by denying everything and allows only the reads the web app makes directly, only for signed-in users, and never a write. Every change to the rules is tested on the Firestore emulator.

```
match /{document=**} {
  allow read, write: if false;
}
```
