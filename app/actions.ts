"use server";

import { revalidatePath } from "next/cache";

export async function refreshSteamData(steamId: string) {
  revalidatePath(`/profile/${steamId}`);
}
