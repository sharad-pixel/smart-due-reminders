import { Button } from "@/components/ui/button";
import { AUDIENCE_IDS, PLATFORM_AUDIENCES, type PlatformAudience } from "./platformAudience";

export function PlatformAudienceSelector({ value, onChange, label }: {
  value: PlatformAudience;
  onChange: (value: PlatformAudience) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-lg border border-border bg-muted/60 p-1">
      {AUDIENCE_IDS.map((id) => (
        <Button key={id} type="button" size="sm" variant="ghost" aria-pressed={value === id}
          className={`min-h-9 px-3 text-xs sm:text-sm ${value === id ? "bg-card text-foreground shadow-sm hover:bg-card" : "text-muted-foreground"}`}
          onClick={() => onChange(id)}>
          {PLATFORM_AUDIENCES[id].label}
        </Button>
      ))}
    </div>
  );
}