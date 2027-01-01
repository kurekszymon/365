// Planner writes go out one at a time, in the order the user made them.
//
// They used to be fired concurrently, which is fine until a change is reversed
// straight away: a delete is two requests, so an undo sent in between could
// land before the delete finished and leave the table deleted in the database
// while the canvas showed it. Queueing whole jobs rather than single requests
// is what closes that gap. It also keeps a table's insert behind its hall's,
// which the hall_id foreign key needs.
//
// A failed job does not stop the queue: run() has already told the user.
let tail: Promise<unknown> = Promise.resolve()

export const enqueueWrite = (job: () => Promise<boolean>): Promise<boolean> => {
  const result = tail.then(job).catch((error: unknown) => {
    console.error("[sync] queued write threw", error)
    return false
  })
  tail = result
  return result
}

// Resolves once everything queued so far has settled. Mutations read the active
// wedding when they run, so this has to be awaited before switching weddings.
export const flushWrites = async (): Promise<void> => {
  await tail
}
