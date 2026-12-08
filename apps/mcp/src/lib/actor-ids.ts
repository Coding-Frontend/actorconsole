import { actorConsoleApi } from "./actorconsole-api.js";

/** Apify Actor IDs written as `username~name` are resolved; anything else is already internal. */
function isApifyActorRef(value: string): boolean {
  return value.includes("~");
}

export async function resolveInternalActorId(actorRef: string): Promise<string> {
  if (!isApifyActorRef(actorRef)) return actorRef;
  const result = await actorConsoleApi<{ actor?: { id?: string } }>(
    `/actors/${encodeURIComponent(actorRef)}`,
  );
  const id = result?.actor?.id;
  if (!id) throw new Error(`Actor ${actorRef} is not tracked in this workspace`);
  return id;
}

/** Accept ActorConsole IDs or `username~name` Apify IDs everywhere publishing needs internal IDs. */
export async function resolveInternalActorIds(actorRefs: string[]): Promise<string[]> {
  const resolved: string[] = [];
  for (const ref of actorRefs) resolved.push(await resolveInternalActorId(ref));
  return [...new Set(resolved)];
}
