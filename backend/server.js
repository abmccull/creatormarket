/**
 * Compatibility entry point.
 * The supported server is backend/src/server.js (`npm start`).
 * This file re-exports that app so older imports keep working.
 */
module.exports = require('./src/server');

if (require.main === module) {
  require('./src/server');
}
