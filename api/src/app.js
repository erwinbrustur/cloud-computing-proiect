const express = require("express");
const helmet = require("helmet");
const { createRequestLogger } = require("./middleware/request-logger");
const { notFound, handleError } = require("./middleware/errors");
const categoriesRouter = require("./routes/categories");
const auctionsRouter = require("./routes/auctions");

// Builds the Express app without listening (API-7): the server and the tests start it.
// `log` receives one line per request; tests pass their own function.
function createApp({ log = console.log } = {}) {
  const app = express();

  // First, so that every request is timed and logged.
  app.use(createRequestLogger(log));
  // Before the body parser, so that 400, 404 and 500 responses get the headers too (SEC-7).
  app.use(helmet());
  app.use(express.json());

  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api/categories", categoriesRouter);
  app.use("/api/auctions", auctionsRouter);

  // After all routes (API-6).
  app.use(notFound);
  app.use(handleError);

  return app;
}

module.exports = { createApp };
