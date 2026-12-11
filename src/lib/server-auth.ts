import { getVerifiedSessionUuid } from "@/lib/session-auth";

export async function requireSessionUuid(): Promise<string> {
  const sessionUuid = await getVerifiedSessionUuid();
  if (!sessionUuid) throw new Error("Not authenticated");
  return sessionUuid;
}
