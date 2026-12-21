# REST API standards

Scope: the HTTP interface, in `api/src/`. Rule IDs (`API-<n>`) are cited in plans, critiques and reviews. The rules come from the PWCC course: [Express](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/express) and [REST APIs](https://mihai-gheorghe.gitbook.io/pwcc-suport-curs/backend-in-javascript/api-rest), adapted to this project.

## API-1. Resources are plural nouns, under `/api`

A collection and its items: `/api/auctions`, `/api/auctions/:id`; a child collection: `/api/auctions/:id/bids`. No verbs in paths (`/api/getAuctions`, `/api/createAuction`). The current user is the exception: `/api/users/me`. The `/api` prefix keeps the API apart from the routes of the web app.

## API-2. HTTP methods by their meaning

GET reads, POST creates, PATCH changes the fields it receives, DELETE removes. GET never changes data.

## API-3. Status codes

| Code | When |
| --- | --- |
| 200 | a successful read or update, with the resource in the body |
| 201 | a resource was created; the `Location` header holds its address |
| 204 | a successful delete, no body |
| 400 | invalid JSON or data that fails validation |
| 401 | missing, invalid or expired credentials |
| 403 | the user is known but not allowed |
| 404 | the resource or the route does not exist |
| 409 | conflict with existing data or state, for example a bid on an auction that has ended |
| 429 | too many requests |
| 500 | an unexpected error on the server |

## API-4. One error format

Every error response has the same JSON shape: `{ "error": "<message>" }`. A validation error (400) may add `fields`, one message per invalid field, so the web app can show each message next to its input. Messages are short, in Romanian, and safe to show to the user.

```json
{ "error": "Datele trimise nu sunt valide", "fields": { "title": "Titlul este obligatoriu" } }
```

## API-5. Validate every field on the server

Client-side checks can be bypassed (curl, Postman). Each field is checked for presence, type, length and allowed values before any data changes; unknown fields are ignored.

```javascript
const { title, description = "" } = req.body ?? {};
if (typeof title !== "string" || title.trim() === "") {
  return res.status(400).json({ error: "Datele trimise nu sunt valide", fields: { title: "Titlul este obligatoriu" } });
}
```

## API-6. A 404 handler for unknown routes and one error handler

After the routes: a middleware that answers 404 for unknown routes, then an error middleware with four parameters. It uses `error.status` when set (400 for invalid JSON) and answers 500 otherwise, without the stack trace, which goes only to the server log.

```javascript
app.use((req, res) => {
  res.status(404).json({ error: `Ruta ${req.method} ${req.path} nu există` });
});

app.use((error, req, res, next) => {
  const status = error.status ?? 500;
  if (status >= 500) console.error(error);
  res.status(status).json({ error: status >= 500 ? "Eroare internă a serverului" : error.message });
});
```

## API-7. The app is built separately from the server

A function builds and returns the Express app without listening; a separate entry point reads the configuration and calls `listen()`. Tests import the app and start it on a free port.

## API-8. JSON in camelCase

Field names in requests and responses use camelCase (`createdAt`, `endsAt`). Dates are ISO 8601 strings; Firestore `Timestamp` values are converted before a response is sent.

## API-9. Responses never contain secrets

Tokens, internal fields and data of other users that the client does not need are removed before an object is sent.
