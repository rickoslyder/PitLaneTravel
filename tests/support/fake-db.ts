/**
 * A recording stand-in for the Drizzle client, for unit tests of server actions
 * and route handlers. Every builder method returns the same chain; awaiting the
 * chain resolves to the next queued result for that operation (default `[]`).
 */

export type FakeDbOp = "select" | "insert" | "update" | "delete"

export interface FakeDbCall {
  op: FakeDbOp
  steps: { method: string; args: unknown[] }[]
}

export function createFakeDb() {
  const calls: FakeDbCall[] = []
  const queues: Record<FakeDbOp, unknown[][]> = {
    select: [],
    insert: [],
    update: [],
    delete: []
  }

  function start(op: FakeDbOp, args: unknown[]) {
    const call: FakeDbCall = { op, steps: [{ method: op, args }] }
    calls.push(call)
    const chain: unknown = new Proxy(
      {},
      {
        get(_target, prop) {
          if (prop === "then") {
            const result = queues[op].shift() ?? []
            return (
              resolve: (value: unknown) => unknown,
              reject: (reason: unknown) => unknown
            ) => Promise.resolve(result).then(resolve, reject)
          }
          return (...stepArgs: unknown[]) => {
            call.steps.push({ method: String(prop), args: stepArgs })
            return chain
          }
        }
      }
    )
    return chain
  }

  const db = {
    select: (...args: unknown[]) => start("select", args),
    insert: (...args: unknown[]) => start("insert", args),
    update: (...args: unknown[]) => start("update", args),
    delete: (...args: unknown[]) => start("delete", args),
    transaction: async (fn: (tx: unknown) => unknown) => fn(db)
  }

  return {
    db,
    calls,
    /** Queue the rows the next awaited `op` chain resolves to. */
    queue(op: FakeDbOp, rows: unknown[]) {
      queues[op].push(rows)
    },
    /** Calls that write: insert, update or delete. */
    writes() {
      return calls.filter(call => call.op !== "select")
    },
    /** The argument passed to `.values()` or `.set()` on the nth write. */
    payload(index = 0): unknown {
      const write = calls.filter(call => call.op !== "select")[index]
      const step = write?.steps.find(
        candidate => candidate.method === "values" || candidate.method === "set"
      )
      return step?.args[0]
    }
  }
}

export type FakeDb = ReturnType<typeof createFakeDb>
