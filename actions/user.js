"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/prisma";
import { getUserOrThrow } from "@/lib/checkUser";
import { ensureInsights } from "@/lib/insights";
import { parseIndustryKey } from "@/lib/industry";
import { profileSchema } from "@/app/lib/schema";

export async function updateUser(input) {
  const user = await getUserOrThrow();
  const data = profileSchema.parse(input);
  if (!parseIndustryKey(data.industry)) throw new Error("Unknown industry");

  // The user row points at the industry's insights, so they must exist first
  await ensureInsights(data.industry);

  await db.user.update({ where: { id: user.id }, data });

  revalidatePath("/", "layout");
  return { success: true };
}
