"use client";

import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { improveWithAI } from "@/actions/resume";
import { Button } from "@/components/ui/button";
import useFetch from "@/hooks/use-fetch";

export default function ImproveButton({ type, value, onChange }) {
  const { loading, run } = useFetch(
    improveWithAI,
    "The AI is busy right now. Please try again in a moment."
  );

  const improve = async () => {
    const original = value;
    const improved = await run({ current: original, type });
    if (!improved) return;
    onChange(improved);
    toast.success("Wording improved", {
      description: "Check every claim and fill in any [placeholders].",
      action: { label: "Undo", onClick: () => onChange(original) },
      duration: 10000,
    });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={improve}
      disabled={loading || !value.trim()}
    >
      {loading ? <Loader2 className="animate-spin" /> : <Sparkles />}
      {loading ? "Improving…" : "Improve with AI"}
    </Button>
  );
}
