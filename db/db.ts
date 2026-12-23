/*
<ai_context>
Initializes the database connection and schema for the app.
Uses a robust singleton pattern with proper connection management.
</ai_context>
*/

import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"
import { requiredServerEnv } from "@/config/server-env"

// Global declarations
declare global {
  var _db: ReturnType<typeof drizzle> | undefined
  var _client: ReturnType<typeof postgres> | undefined
}

// DATABASE_URL points at the Supabase connection pooler, which runs in
// transaction mode and routes each statement to whichever backend is free.
// postgres-js prepares statements by default; a prepared Parse/Bind pair can
// then land on a different backend than the one it was prepared on, and the
// query hangs waiting for a response instead of erroring. During `next build`
// every DB-backed page hits this pool concurrently, so a single hang pushes
// the affected page past Next's static-generation limit. (Reads are now shared
// across workers and bounded by lib/build-query-cache.ts.) `prepare: false` uses the simple query protocol, which has no
// backend affinity and is the documented fix for transaction-mode poolers.
// Runtime pool, per server instance. Every instance holds up to `max`
// connections against the pooler's 200 client slots, and a burst of requests
// starts many instances (378 race page requests in 3 seconds hit EMAXCONN). A
// page reads through the data cache and shares running reads (see
// lib/public-cache.ts), so three connections serve an instance's queries
// without queueing for long, and ten idle seconds return the slots quickly.
const poolOptions = {
  max: 3,
  idle_timeout: 10,
  connect_timeout: 10,
  prepare: false,
  max_pipeline: 1
}

// `next build` fans out static prerendering across worker processes. Each
// worker holds its own client, so the runtime pool size multiplied by the
// worker count can exceed Supavisor's 200-client ceiling. Keep build pools to
// three connections per worker (2 workers x 3 = 6, still far below the 200
// ceiling) so concurrent queries such as /sitemap.xml's Promise.all do not
// serialize and time out; runtime keeps the normal pool.
const buildPoolOptions = {
  max: 3,
  idle_timeout: 5,
  connect_timeout: 10,
  prepare: false,
  max_pipeline: 1
}

export function getPoolOptions(
  env: Record<string, string | undefined> = process.env
) {
  const options: PoolOptions =
    env.NEXT_PHASE === "phase-production-build"
      ? buildPoolOptions
      : poolOptions
  return options
}

// postgres-js pipelines queued queries onto a busy connection (up to
// max_pipeline, 100 by default) and matches responses to queries by order.
// Through the transaction-mode pooler, one lost or reordered response would
// hand every later query on that connection the previous query's rows, which
// fits the misdelivered reads seen in production (circuit rows decoded as
// grandstand joins or race-history rows). max_pipeline: 1 lets a connection
// have only one query in flight (the next is sent after the current one
// finishes), so responses cannot be matched to the wrong query. Queries then
// queue per connection instead of pipelining. It is 1 rather than 0 because
// postgres-js runs a query's onexecute hook only while sent.length <
// max_pipeline; with 0 that hook never runs, and sql.begin() (which
// db.transaction() uses) relies on it to reserve the connection, so every
// transaction failed with UNSAFE_TRANSACTION. postgres-js reads this option
// (and PGMAX_PIPELINE) but its type declarations omit it, so it is declared
// here.
type PoolOptions = NonNullable<Parameters<typeof postgres>[1]> & {
  max_pipeline: number
}

// Connection function with pooling
function createConnection() {
  const connectionString = requiredServerEnv("DATABASE_URL")
  const options = getPoolOptions()

  // In production, use the global singleton
  if (process.env.NODE_ENV === "production") {
    if (!global._db) {
      console.log("[DB] Initializing production database connection...")
      global._client = postgres(connectionString, options)
      global._db = drizzle(global._client, { schema })
    }
    return global._db
  }

  // In development, use module-level singleton
  if (!global._db) {
    console.log("[DB] Initializing development database connection...")
    global._client = postgres(connectionString, options)
    global._db = drizzle(global._client, { schema })
  }
  return global._db
}

/**
 * Build only. Drops this process's pool so the next query opens fresh
 * connections. `next build` calls it after a read has gone unanswered: Next
 * retries a timed-out page in the same worker, and that retry would otherwise
 * queue behind the same wedged connections. The old pool gets a few seconds to
 * finish whatever it is doing and is then closed. Never acts at runtime.
 */
export async function resetBuildConnection(
  env: Record<string, string | undefined> = process.env
): Promise<void> {
  if (env.NEXT_PHASE !== "phase-production-build") return
  const stale = global._client
  global._client = undefined
  global._db = undefined
  if (stale) {
    void stale.end({ timeout: 5 }).catch(() => {})
  }
}

// Handle cleanup
if (process.env.NODE_ENV !== "production") {
  process.on("beforeExit", async () => {
    if (global._client) {
      await global._client.end()
      global._client = undefined
      global._db = undefined
      console.log("[DB] Closed database connection")
    }
  })
}

type Db = ReturnType<typeof drizzle>

export const db: Db = new Proxy({} as Db, {
  get(_target, prop) {
    const real = createConnection()
    const value = Reflect.get(real as object, prop, real)
    return typeof value === "function" ? value.bind(real) : value
  }
})
