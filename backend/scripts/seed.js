#!/usr/bin/env node
/**
 * Seed helper for local development only.
 * Does not insert data and never targets production.
 */
if (process.env.NODE_ENV === 'production') {
  console.error('Refusing to seed a production database.');
  process.exit(1);
}

console.log('No automatic seed is implemented.');
console.log('Use backend/db/004_seed_data.sql against a local database if you need sample rows.');
console.log('Do not run seed data against production.');
