# Web app standards

Scope: the Vue 3 single-page app, in `web/`. Rule IDs (`WEB-<n>`) are cited in plans, critiques and reviews. The rules come from the TIC course: [Vue projects with Vite](https://mihai-gheorghe.gitbook.io/tic/advanced-vuejs/vite) and the assignment's requirements for Vue Router, Pinia and a responsive interface, written for this project.

## WEB-1. Single-file components with `<script setup>`

Components use the Composition API in `<script setup>`. A component that grows past one screen of template or holds logic used elsewhere is split: the logic moves to a composable (`useSomething`) or a store.

## WEB-2. Pages are routes; protected pages have a guard

Every page is a route in `src/router/`, and its component is in `src/views/`. A page that needs a signed-in user has `meta: { requiresAuth: true }`; one global guard sends a signed-out user to the sign-in page and back afterwards.

## WEB-3. Shared state in Pinia stores

State used by more than one component (the signed-in user, lists that several pages show) lives in a Pinia setup store in `src/stores/`. Components do not keep their own copy of shared data.

## WEB-4. HTTP calls only in the API module

All requests to the API go through one module in `src/services/`, which adds the ID token of the signed-in user and turns error responses (`API-4`) into errors that carry the message and the field messages. Components and stores never call `fetch` directly.

## WEB-5. Firestore in the browser is read-only

The web app never writes to Firestore (`SEC-11`). It reads directly only what the security rules allow, with listeners (`onSnapshot`) that stop when their component is unmounted (`onUnmounted`).

## WEB-6. Every asynchronous view has its states

A view that loads data shows a loading state, an empty state and an error state with a message the user understands, in Romanian.

## WEB-7. Forms validate twice

A form checks its fields before sending, for quick feedback, and shows the field messages the API returns (`API-4`) next to the inputs. The client check never replaces the server check (`API-5`).

## WEB-8. Responsive from 360 pixels

Every page works from a 360-pixel-wide phone to a desktop: no horizontal scrolling, readable text, controls large enough to tap. Layouts use the grid and breakpoints of the UI library or CSS, not fixed widths.

## WEB-9. Configuration from `VITE_` variables

Settings that change between environments (the Firebase web configuration, the API address in production) come from `import.meta.env.VITE_…`, defined in `web/.env.local`; `web/.env.example` lists them without values.
