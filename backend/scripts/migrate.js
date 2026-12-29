#!/usr/bin/env node
/**
 * Local/test helper that prints the SQL files a developer should apply.
 * This script never connects to a production database.
 */
const fs = require('fs');
const path = require('path');

if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to run migrations in production from this helper.');
  process.exit(1);
}

const dbDir = path.join(__dirname, '..', 'db');
const files = fs
  .readdirSync(dbDir)
  .filter((name) => name.endsWith('.sql'))
  .sort();

console.log('Apply these SQL files to a local/dev database, in order:');
for (const file of files) {
  console.log(` - backend/db/${file}`);
}
console.log('This helper does not execute SQL. Use the Supabase SQL editor or psql locally.');
