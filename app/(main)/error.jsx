"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function Error({ error, reset }) {
  useEffect(() => console.error(error), [error]);

  return (
    <div className="page flex flex-col items-center gap-4 py-24 text-center">
      <h1 className="text-3xl font-bold">This page couldn&apos;t load</h1>
      <p className="max-w-[45ch] text-muted-foreground">
        Your saved work hasn&apos;t been changed. It&apos;s usually a short hiccup, so try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  );
}
