import { t } from "@lingui/core/macro";
import { ChevronDown, SlidersHorizontal } from "lucide-react";

import { useFontSize, type FontSize } from "~/providers/font-size";

const fontSizeOptions: { value: FontSize; label: () => string }[] = [
  { value: "small", label: () => t`Small` },
  { value: "medium", label: () => t`Medium` },
  { value: "large", label: () => t`Large` },
];

export function FontSizeSelector() {
  const { fontSize, setFontSize } = useFontSize();

  return (
    <div className="relative inline-flex w-full max-w-[180px] items-center">
      <SlidersHorizontal
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
        aria-hidden="true"
      />
      <select
        id="font-size-select"
        value={fontSize}
        onChange={(e) => setFontSize(e.target.value as FontSize)}
        className="block h-control-md w-full appearance-none rounded-[var(--radius-md)] border border-control bg-input-bg bg-none pl-10 pr-8 text-sm text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-control-hover hover:bg-input-bg-hover focus:border-accent focus:bg-input-bg-focus focus:outline-none focus:ring-[3px] focus:ring-accent-ring"
      >
        {fontSizeOptions.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label()}
          </option>
        ))}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
        aria-hidden="true"
      />
    </div>
  );
}
