"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// onDownload receives the PDF module, which is only fetched on click
export default function DownloadButton({ onDownload, ...props }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    setBusy(true);
    try {
      await onDownload(await import("@/lib/pdf"));
      toast.success("PDF downloaded");
    } catch (error) {
      console.error(error);
      toast.error("The PDF couldn't be created. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button type="button" onClick={handleClick} disabled={busy} {...props}>
      {busy ? <Loader2 className="animate-spin" /> : <Download />}
      {busy ? "Creating PDF…" : "Download PDF"}
    </Button>
  );
}
