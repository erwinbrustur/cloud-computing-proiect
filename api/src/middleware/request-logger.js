// Logs one line per finished request: method, path, status, duration.
function createRequestLogger(log) {
  return (req, res, next) => {
    const start = performance.now();
    res.on("finish", () => {
      // Without the query string: it may carry tokens later (SEC-10).
      // originalUrl, because mounted routers rewrite req.url.
      const path = req.originalUrl.split("?")[0];
      const ms = Math.round(performance.now() - start);
      log(`${req.method} ${path} ${res.statusCode} ${ms}ms`);
    });
    next();
  };
}

module.exports = { createRequestLogger };
