import { ChevronDown, Languages } from "lucide-react";

import { useLocalisation } from "~/hooks/useLocalisation";
import { localeNames } from "~/locales";

export function LanguageSelector() {
  const { locale, setLocale, availableLocales } = useLocalisation();

  return (
    <div className="relative inline-flex w-full max-w-[180px] items-center">
      <Languages
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
        aria-hidden="true"
      />
      <select
        id="language-select"
        value={locale}
        onChange={(e) => setLocale(e.target.value as any)}
        className="block h-control-md w-full appearance-none rounded-[var(--radius-md)] border border-control bg-input-bg bg-none pl-10 pr-8 text-sm text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-control-hover hover:bg-input-bg-hover focus:border-accent focus:bg-input-bg-focus focus:outline-none focus:ring-[3px] focus:ring-accent-ring"
      >
        {availableLocales.map((loc) => (
          <option key={loc} value={loc}>
            {localeNames[loc]}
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
