import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

// Disable prefetch as it's not supported by Supabase connection pooler
const connectionString = process.env.DATABASE_URL!;

// Create a singleton connection
// For development: use a regular connection
// For production with Supabase: use the connection pooler URL (port 6543) with transaction mode
const client = postgres(connectionString, {
  prepare: false, // Disable prepared statements for pgBouncer compatibility
  max: 1, // Limit connections in serverless environments
});

// Create and export the singleton db instance
export const db = drizzle(client, { schema });

