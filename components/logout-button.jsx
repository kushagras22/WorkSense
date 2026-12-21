"use client";

import { useState } from "react";
import { useClerk } from "@clerk/nextjs";
import { Loader2, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function LogoutButton(props) {
  const { signOut } = useClerk();
  const [busy, setBusy] = useState(false);

  const logOut = async () => {
    // The editors object to closing the page while something isn't saved yet
    const unsaved = !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
    if (unsaved && !window.confirm("Your last changes aren't saved yet. Log out anyway?")) return;

    setBusy(true);
    try {
      await signOut({ redirectUrl: "/" });
    } catch (error) {
      console.error(error);
      toast.error("Couldn't log you out. Please try again.");
      setBusy(false);
    }
  };

  return (
    <Button type="button" onClick={logOut} disabled={busy} {...props}>
      {busy ? <Loader2 className="animate-spin" /> : <LogOut />}
      {busy ? "Logging out…" : "Log out"}
    </Button>
  );
}
