import { useId } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AUDIENCE_IDS, PLATFORM_AUDIENCES, type PlatformAudience } from "./platformAudience";

export function PlatformAudienceSelector({ value, onChange, label }: {
  value: PlatformAudience;
  onChange: (value: PlatformAudience) => void;
  label: string;
}) {
  // Unique per instance: the hero and the platform section both render this
  // selector, and a shared layout id would slide one pill between sections.
  const indicatorId = useId();
  const still = useReducedMotion() === true;

  return (
    <div role="group" aria-label={label} className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-lg border border-border bg-muted/60 p-1">
      {AUDIENCE_IDS.map((id) => {
        const active = value === id;
        return (
          <Button key={id} type="button" size="sm" variant="ghost" aria-pressed={active}
            className={`relative min-h-9 px-3 text-xs sm:text-sm transition-colors ${active ? "text-foreground" : "text-muted-foreground hover:bg-transparent hover:text-foreground"}`}
            onClick={() => onChange(id)}>
            {active && (
              <motion.span aria-hidden="true" layoutId={indicatorId}
                className="absolute inset-0 rounded-md border border-border/70 bg-card shadow-sm"
                transition={still ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 34, mass: 0.7 }} />
            )}
            <span className="relative z-10">{PLATFORM_AUDIENCES[id].label}</span>
          </Button>
        );
      })}
    </div>
  );
}
