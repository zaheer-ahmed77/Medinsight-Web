/** @type { import("drizzle-kit").Config } */
require('dotenv').config({ path: '.env.local' });
module.exports = {
  schema: './lib/schema.js',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL,
  },
};
