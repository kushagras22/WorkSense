import { useCallback, useState } from "react";
import { toast } from "sonner";

// Runs a server action and tracks its loading state. Resolves to the result, or
// to undefined after showing errorMessage. The server's own message isn't shown
// because Next.js hides it in production.
export default function useFetch(
  action,
  errorMessage = "Something went wrong. Please try again."
) {
  const [loading, setLoading] = useState(false);

  const run = useCallback(
    async (...args) => {
      setLoading(true);
      try {
        return await action(...args);
      } catch (error) {
        // Let Next.js handle redirects thrown by the server
        if (error?.digest?.startsWith?.("NEXT_REDIRECT")) throw error;
        console.error(error);
        toast.error(errorMessage);
      } finally {
        setLoading(false);
      }
    },
    [action, errorMessage]
  );

  return { loading, run };
}
