const DEFAULT_PORT = "3000";
const DEFAULT_EMULATOR_HOST = "127.0.0.1:8080"; // the address in firebase.json
const EMULATOR_PROJECT_ID = "demo-licitatii-live"; // "demo-": never a real project

// Reads the API configuration from environment variables.
// Pure, so tests can check it without starting the server.
function readConfig(env) {
  const value = env.PORT ?? DEFAULT_PORT;
  const port = Number(value);
  // The regex rejects "", "3.5", "-1" and " 80", which Number() would accept.
  if (!/^\d+$/.test(value) || port < 1 || port > 65535) {
    throw new Error(`PORT must be an integer from 1 to 65535, got "${value}"`);
  }
  return { port };
}

// Chooses between the emulator and the real project.
// The emulator wins when both are set, so tests never reach real data.
function readFirestoreConfig(env) {
  // `||`, not `??`: a line without a value in .env is an empty string.
  if (env.FIRESTORE_EMULATOR_HOST || !env.GOOGLE_APPLICATION_CREDENTIALS) {
    return {
      emulatorHost: env.FIRESTORE_EMULATOR_HOST || DEFAULT_EMULATOR_HOST,
      // Set by `npm test` (emulators:exec) and by the tests, not in .env.
      projectId: env.GCLOUD_PROJECT || EMULATOR_PROJECT_ID,
    };
  }
  return { keyPath: env.GOOGLE_APPLICATION_CREDENTIALS };
}

module.exports = { readConfig, readFirestoreConfig };
