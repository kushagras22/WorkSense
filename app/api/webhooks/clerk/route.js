import { verifyWebhook } from "@clerk/nextjs/webhooks";
import { deleteUserByClerkId } from "@/lib/deleteUser";

export async function POST(req) {
  let evt;

  try {
    // Reads CLERK_WEBHOOK_SIGNING_SECRET from the environment
    evt = await verifyWebhook(req);
  } catch (error) {
    console.error("Clerk webhook verification failed:", error);
    return new Response("Webhook verification failed", { status: 400 });
  }

  if (evt.type === "user.deleted") {
    try {
      await deleteUserByClerkId(evt.data.id);
    } catch (error) {
      console.error("Failed to delete user from database:", error);
      // A non-2xx response makes Clerk retry the delivery
      return new Response("Failed to delete user", { status: 500 });
    }
  }

  return new Response("OK", { status: 200 });
}
