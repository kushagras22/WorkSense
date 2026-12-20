"use server";

import { db } from "@/lib/prisma";
import { auth } from "@clerk/nextjs/server";
import { checkUser } from "@/lib/checkUser";
import { generateAIInsights } from "./dashboard";
import { revalidatePath } from "next/cache";

export async function updateUser(data) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized Access");

  // Ensure the Clerk user exists in the database
  const user = await checkUser();
  if (!user) throw new Error("User Not Found");

  try {
    const existingInsight = await db.industryInsight.findUnique({
      where: { industry: data.industry },
      select: { id: true },
    });

    if (!existingInsight) {
      // Slow AI call: keep it outside any database transaction
      const insights = await generateAIInsights(data.industry);

      // Upsert in case another user added the same industry in the meantime
      await db.industryInsight.upsert({
        where: { industry: data.industry },
        update: {},
        create: {
          industry: data.industry,
          ...insights,
          nextUpdate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    }

    const updatedUser = await db.user.update({
      where: { id: user.id },
      data: {
        industry: data.industry,
        experience: data.experience,
        bio: data.bio,
        skills: data.skills,
      },
    });

    revalidatePath("/");
    revalidatePath("/dashboard");
    revalidatePath("/onboarding");
    return updatedUser;
  } catch (error) {
    console.log("Error in updation:", error.message);
    throw new Error("Failed to update profile: " + error.message);
  }
}

export async function getUserOnboardingStatus() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized Access");

  try {
    const user = await db.user.findUnique({
      where: { clerkUserId: userId },
      select: { industry: true },
    });

    return {
      isOnboarded: !!user?.industry,
    };
  } catch (error) {
    console.log("Error checking onboarding status:", error.message);
    return { isOnboarded: false };
  }
}