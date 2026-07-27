import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// Load the database URL from the environment variables
const sql = neon(process.env.DATABASE_URL);

// Create the Drizzle instance
export const db = drizzle(sql);
