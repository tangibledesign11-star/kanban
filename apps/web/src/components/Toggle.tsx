import { Switch } from "@headlessui/react";
import { twMerge } from "tailwind-merge";

export type ToggleSize = "sm" | "md" | "lg";

const trackSizeClasses: Record<ToggleSize, string> = {
  sm: "h-[14px] w-[26px]",
  md: "h-[18px] w-[32px]",
  lg: "h-[22px] w-[40px]",
};

const knobSizeClasses: Record<ToggleSize, string> = {
  sm: "h-[10px] w-[10px]",
  md: "h-[14px] w-[14px]",
  lg: "h-[18px] w-[18px]",
};

const knobTranslateClasses: Record<ToggleSize, string> = {
  sm: "translate-x-[12px]",
  md: "translate-x-[14px]",
  lg: "translate-x-[18px]",
};

const Toggle = ({
  isChecked,
  onChange,
  label,
  disabled,
  size = "md",
  showLabel = true,
  labelPosition = "before",
}: {
  isChecked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
  size?: ToggleSize;
  showLabel?: boolean;
  labelPosition?: "before" | "after";
}) => (
  <div className="flex items-center">
    {showLabel && labelPosition === "before" && (
      <span
        className={twMerge(
          "mr-2 text-xs text-secondary",
          disabled && "opacity-[0.45]",
        )}
      >
        {label}
      </span>
    )}
    <Switch
      checked={isChecked}
      onChange={onChange}
      disabled={disabled}
      className={twMerge(
        "relative inline-flex flex-shrink-0 cursor-pointer items-center rounded-full p-[2px] transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--surface)] disabled:cursor-not-allowed disabled:opacity-[0.45]",
        trackSizeClasses[size],
        isChecked
          ? "bg-accent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16)] hover:bg-accent-hover"
          : "bg-switch-track hover:bg-switch-track-hover",
      )}
    >
      <span className="sr-only">{label}</span>
      <span
        aria-hidden="true"
        className={twMerge(
          "pointer-events-none inline-block translate-x-0 transform rounded-full bg-switch-knob shadow-flat ring-0 transition duration-200 ease-in-out",
          knobSizeClasses[size],
          isChecked && knobTranslateClasses[size],
        )}
      />
    </Switch>
    {showLabel && labelPosition === "after" && (
      <span
        className={twMerge(
          "ml-2 text-xs text-secondary",
          disabled && "opacity-[0.45]",
        )}
      >
        {label}
      </span>
    )}
  </div>
);

export default Toggle;
