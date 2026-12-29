/**
 * Compatibility entry point.
 * The supported server is backend/src/server.js (`npm start`).
 * This file re-exports that app so older imports keep working.
 */
const app = require('./src/server');

module.exports = app;

if (require.main === module) {
  app.startServer();
}
