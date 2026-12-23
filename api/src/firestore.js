// The only module that initializes the Admin SDK (DATA-4); the storage modules import `db`.
const fs = require("node:fs");
const { initializeApp, cert } = require("firebase-admin/app");
const { getFirestore } = require("firebase-admin/firestore");
const { readFirestoreConfig } = require("./config");

function readKey(keyPath) {
  const text = fs.readFileSync(keyPath, "utf8"); // the error for a missing file names the path
  try {
    return JSON.parse(text);
  } catch {
    // Not the error of JSON.parse: it can quote a part of the key file (SEC-10).
    throw new Error(`GOOGLE_APPLICATION_CREDENTIALS: "${keyPath}" is not a JSON file`);
  }
}

// Initializes the Admin SDK and returns the name of the target, for the startup log.
function connect({ emulatorHost, projectId, keyPath }) {
  if (emulatorHost) {
    // The Firestore client takes the emulator address from this variable.
    process.env.FIRESTORE_EMULATOR_HOST = emulatorHost;
    initializeApp({ projectId });
    return `emulator ${emulatorHost}, project ${projectId}`;
  }
  // Read now, so that a wrong path stops the API at startup, not at the first query.
  const key = readKey(keyPath);
  initializeApp({ credential: cert(key) });
  return `project ${key.project_id}`;
}

const target = connect(readFirestoreConfig(process.env));

module.exports = { db: getFirestore(), target };
