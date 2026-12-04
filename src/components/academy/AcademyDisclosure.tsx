import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

// Native details keeps navigation usable in prerendered HTML without JavaScript.
export const AcademyDisclosure = ({ label, children, variant = "navigation" }: {
  label: string;
  children: ReactNode;
  variant?: "navigation" | "content";
}) => (
  <details
    className="group/navigation rounded-lg border border-border bg-card/35"
    onClick={(event) => {
      if (variant === "navigation" && event.target instanceof Element && event.target.closest("a")) {
        event.currentTarget.open = false;
      }
    }}
    onKeyDown={(event) => {
      if (event.key !== "Escape" || variant !== "navigation") return;
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }}
  >
    <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-4 py-3 text-sm font-semibold [&::-webkit-details-marker]:hidden">
      {label}
      <ChevronDown aria-hidden="true" className="h-4 w-4 shrink-0 text-primary transition-transform group-open/navigation:rotate-180 motion-reduce:transition-none" />
    </summary>
    <div className={cn("border-t border-border p-4", variant === "navigation" && "max-h-[60svh] overflow-y-auto")}>{children}</div>
  </details>
);
