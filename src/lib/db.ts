import { neon, neonConfig, type NeonQueryFunction } from "@neondatabase/serverless";

// Tests en local avec un Postgres classique derrière un proxy HTTP compatible Neon (facultatif).
if (process.env.NEON_HTTP_ENDPOINT) neonConfig.fetchEndpoint = process.env.NEON_HTTP_ENDPOINT;

// Neon over HTTP: one round trip per query, no pool to manage on serverless functions.
// Rows come back as plain objects; `count(*)` is cast to ::int in SQL so it is a number,
// and timestamptz values arrive as Date objects (serialised to ISO strings by Response.json).

let client: NeonQueryFunction<false, false> | null = null;

export function sql(): NeonQueryFunction<false, false> {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL is not set");
    client = neon(url);
  }
  return client;
}

/** Typed view of a query result (the driver returns Record<string, any>[]). */
export async function rows<T>(query: Promise<unknown>): Promise<T[]> {
  return (await query) as T[];
}

export async function first<T>(query: Promise<unknown>): Promise<T | null> {
  const list = (await query) as T[];
  return list[0] ?? null;
}
