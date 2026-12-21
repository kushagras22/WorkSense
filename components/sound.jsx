"use client";

import { useEffect } from "react";
import { Volume2, VolumeX } from "lucide-react";
import Tip from "@/components/tip";
import { Button } from "@/components/ui/button";
import { play, toggleSounds, useSoundsEnabled } from "@/lib/sound";

const CLICKABLE =
  'a[href], button, summary, label, [role="button"], [role="tab"], [role="menuitem"], [role="option"]';

// One listener for the whole site. Add data-no-click-sound to anything that is
// silent or makes its own sound.
export function ClickSounds() {
  useEffect(() => {
    const onClick = (event) => {
      const element = event.target instanceof Element && event.target;
      if (!element || element.closest("[data-no-click-sound]")) return;
      if (element.closest(CLICKABLE)) play("click");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

export function SoundToggle({ side, className }) {
  const enabled = useSoundsEnabled();

  return (
    <Tip text={enabled ? "Sounds on" : "Sounds off"} side={side} className={className}>
      <Button
        variant="ghost"
        size="icon"
        data-no-click-sound
        aria-label="Interface sounds"
        aria-pressed={enabled}
        onClick={toggleSounds}
      >
        {enabled ? <Volume2 className="size-5" /> : <VolumeX className="size-5" />}
      </Button>
    </Tip>
  );
}
