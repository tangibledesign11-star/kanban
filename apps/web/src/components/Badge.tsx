import type { MouseEvent, ReactNode } from "react";
import { X } from "lucide-react";
import { twMerge } from "tailwind-merge";

export type BadgeTone =
  | "neutral"
  | "accent"
  | "success"
  | "warning"
  | "danger";

export type BadgeSize = "sm" | "md" | "lg";

export type PillTone = BadgeTone;
export type PillSize = BadgeSize;

const badgeToneClasses: Record<BadgeTone, string> = {
  neutral: "border-default bg-surface-muted text-secondary",
  accent: "border-[var(--accent-ring)] bg-accent-soft text-accent",
  success:
    "border-[color:color-mix(in_srgb,var(--status-success)_22%,transparent)] bg-status-success-soft text-status-success",
  warning:
    "border-[color:color-mix(in_srgb,var(--status-warning)_22%,transparent)] bg-status-warning-soft text-status-warning",
  danger: "border-[var(--status-danger-ring)] bg-status-danger-soft text-status-danger",
};

const badgeDotClasses: Record<BadgeTone, string> = {
  neutral: "bg-[var(--text-subtle)]",
  accent: "bg-accent",
  success: "bg-status-success-dot",
  warning: "bg-status-warning-dot",
  danger: "bg-status-danger-dot",
};

const badgeSizeClasses: Record<BadgeSize, string> = {
  sm: "h-control-xs px-[10px] py-[5px] text-xs leading-none gap-x-1.5",
  md: "h-control-sm px-3 py-1.5 text-sm leading-none gap-x-1.5",
  lg: "h-8 px-3.5 py-[7px] text-base leading-none gap-x-2",
};

export interface BadgeProps {
  value: ReactNode;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  count?: ReactNode;
  tone?: BadgeTone;
  size?: BadgeSize;
  plain?: boolean;
  selected?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  onDismiss?: (event: MouseEvent<HTMLButtonElement>) => void;
  dismissLabel?: string;
  className?: string;
}

export type PillProps = BadgeProps;

const Badge = ({
  value,
  iconLeft,
  iconRight,
  count,
  tone = "neutral",
  size = "md",
  plain = false,
  selected = false,
  disabled = false,
  onClick,
  onDismiss,
  dismissLabel = "Remove",
  className,
}: BadgeProps) => {
  const isInteractive = Boolean(onClick);
  const dotColor = selected ? "bg-on-accent" : badgeDotClasses[tone];
  const focusRingClasses =
    "focus-visible:outline-none focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent-ring";

  const baseClasses = twMerge(
    "inline-flex w-fit shrink-0 items-center whitespace-nowrap rounded-full border font-medium transition-colors",
    selected
      ? "border-accent bg-accent text-on-accent"
      : badgeToneClasses[tone],
    badgeSizeClasses[size],
    isInteractive &&
      !disabled &&
      (selected
        ? "cursor-pointer hover:border-accent-hover hover:bg-accent-hover"
        : tone === "neutral"
          ? "cursor-pointer bg-surface text-primary hover:border-control-hover hover:bg-surface-hover"
          : "cursor-pointer hover:border-control-hover"),
    isInteractive && !onDismiss && focusRingClasses,
    disabled && "pointer-events-none cursor-not-allowed opacity-[0.45]",
    className,
  );

  const leadingElement = iconLeft ? (
    <span className="inline-flex shrink-0 items-center" aria-hidden="true">
      {iconLeft}
    </span>
  ) : !plain ? (
    <span
      className={twMerge(
        "shrink-0 rounded-full",
        size === "lg" ? "h-2 w-2" : "h-1.5 w-1.5",
        dotColor,
      )}
      aria-hidden="true"
    />
  ) : null;

  const dismissButton = onDismiss ? (
    <button
      type="button"
      disabled={disabled}
      aria-label={dismissLabel}
      onClick={(event) => {
        event.stopPropagation();
        onDismiss(event);
      }}
      className={twMerge(
        "inline-flex shrink-0 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring",
        disabled && "pointer-events-none",
      )}
    >
      <X className="h-3 w-3" aria-hidden="true" />
    </button>
  ) : null;

  const labelContent = (
    <>
      {leadingElement}
      <span>{value}</span>
      {count !== undefined && count !== null && (
        <span className="font-mono font-medium tabular-nums opacity-80">
          {count}
        </span>
      )}
      {iconRight && (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {iconRight}
        </span>
      )}
    </>
  );

  if (onClick && onDismiss) {
    return (
      <span className={baseClasses} aria-disabled={disabled || undefined}>
        <button
          type="button"
          disabled={disabled}
          aria-pressed={selected || undefined}
          onClick={onClick}
          className="inline-flex items-center gap-x-[inherit] rounded-full focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
        >
          {labelContent}
        </button>
        {dismissButton}
      </span>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        aria-pressed={selected || undefined}
        onClick={onClick}
        className={baseClasses}
      >
        {labelContent}
      </button>
    );
  }

  return (
    <span className={baseClasses} aria-disabled={disabled || undefined}>
      {labelContent}
      {dismissButton}
    </span>
  );
};

export const Pill = Badge;

export const codeChipClasses =
  "inline-flex items-center rounded-[var(--radius-sm)] bg-code-bg px-2.5 py-1 font-mono text-xs leading-none tracking-mono text-secondary ring-1 ring-inset ring-default";

export const CodeChip = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => <code className={twMerge(codeChipClasses, className)}>{children}</code>;

export type KbdSize = "sm" | "md" | "lg";

const kbdSizeClasses: Record<KbdSize, string> = {
  sm: "h-4 min-w-[16px] px-1 text-xs",
  md: "h-5 min-w-[20px] px-1 text-xs",
  lg: "h-6 min-w-[24px] px-1.5 text-sm",
};

export const kbdClasses =
  "inline-flex items-center justify-center rounded-[var(--radius-sm)] border border-control bg-surface font-mono font-medium text-secondary shadow-[0_1px_0_0_var(--border-strong)]";

export const Kbd = ({
  children,
  size = "md",
  className,
}: {
  children: ReactNode;
  size?: KbdSize;
  className?: string;
}) => (
  <kbd className={twMerge(kbdClasses, kbdSizeClasses[size], className)}>
    {children}
  </kbd>
);

export default Badge;
