const DEFAULT_PORT = "3000";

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

module.exports = { readConfig };
