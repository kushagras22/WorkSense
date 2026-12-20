import { clerkClient, currentUser } from "@clerk/nextjs/server";
import { deleteUserByClerkId } from "./deleteUser";
import { db } from "./prisma";

const existsInClerk = async (clerkUserId) => {
  const client = await clerkClient();

  try {
    await client.users.getUser(clerkUserId);
    return true;
  } catch (error) {
    // Only a 404 means "deleted"; rethrow outages, rate limits, etc.
    if (error?.status === 404) return false;
    throw error;
  }
};

export const checkUser = async () => {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  try {
    const loggedInUser = await db.user.findUnique({
      where: {
        clerkUserId: user.id,
      },
    });

    if (loggedInUser) {
      return loggedInUser;
    }

    const name =
      [user.firstName, user.lastName].filter(Boolean).join(" ") || "User";

    const email = user.emailAddresses?.[0]?.emailAddress;

    if (!email) {
      throw new Error("No email found for Clerk user");
    }

    // The email may still belong to an account that was deleted in Clerk but
    // not here (e.g. a missed webhook). Clear it so the user can register again.
    const emailOwner = await db.user.findUnique({ where: { email } });

    if (emailOwner && emailOwner.clerkUserId !== user.id) {
      if (await existsInClerk(emailOwner.clerkUserId)) {
        throw new Error("Email is already used by another active account");
      }

      await deleteUserByClerkId(emailOwner.clerkUserId);
    }

    try {
      return await db.user.create({
        data: {
          clerkUserId: user.id,
          name,
          imageUrl: user.imageUrl,
          email,
        },
      });
    } catch (error) {
      // The header and page both call checkUser, so a parallel call may have
      // created this user first.
      if (error?.code === "P2002") {
        const existingUser = await db.user.findUnique({
          where: { clerkUserId: user.id },
        });

        if (existingUser) return existingUser;
      }

      throw error;
    }
  } catch (error) {
    console.error("checkUser failed:", error);
    throw error;
  }
};