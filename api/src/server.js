// Entry point: reads the configuration and starts the API.
const { createApp } = require("./app");
const { readConfig } = require("./config");
const { target } = require("./firestore");

let config;
try {
  config = readConfig(process.env);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

createApp().listen(config.port, (error) => {
  // Express 5 passes startup errors here, for example a port already in use.
  if (error) throw error;
  console.log(`API listening on http://localhost:${config.port}`);
  console.log(`Firestore: ${target}`);
});
