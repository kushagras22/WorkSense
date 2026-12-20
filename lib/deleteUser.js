import { db } from "./prisma";

// Removes a user and everything they own. Child rows go first because their
// foreign keys are ON DELETE RESTRICT. Safe to call if the user doesn't exist.
export const deleteUserByClerkId = async (clerkUserId) => {
  // Prisma ignores undefined filters, which would match every row.
  if (!clerkUserId) {
    throw new Error("clerkUserId is required to delete a user");
  }

  await db.$transaction([
    db.assessment.deleteMany({ where: { user: { clerkUserId } } }),
    db.resume.deleteMany({ where: { user: { clerkUserId } } }),
    db.coverLetter.deleteMany({ where: { user: { clerkUserId } } }),
    db.user.deleteMany({ where: { clerkUserId } }),
  ]);
};
