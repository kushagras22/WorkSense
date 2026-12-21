"use client";

import { format } from "date-fns";

// The server may be in another time zone, so let the browser's version win.
export default function LocalDate({ date, pattern = "d MMM yyyy" }) {
  const value = new Date(date);
  return (
    <time dateTime={value.toISOString()} suppressHydrationWarning>
      {format(value, pattern)}
    </time>
  );
}
