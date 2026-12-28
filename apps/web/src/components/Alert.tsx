import type { ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { twMerge } from "tailwind-merge";

import Button from "~/components/Button";

export type AlertTone = "neutral" | "info" | "success" | "warning" | "danger";
export type AlertSize = "sm" | "md";

const toneIcons: Record<AlertTone, typeof Info> = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

const toneIconColors: Record<AlertTone, string> = {
  neutral: "text-secondary",
  info: "text-accent",
  success: "text-status-success",
  warning: "text-status-warning",
  danger: "text-status-danger",
};

const alertRingClasses: Record<AlertTone, string> = {
  neutral: "ring-default",
  info: "ring-default",
  success: "ring-default",
  warning: "ring-[color:color-mix(in_srgb,var(--status-warning)_30%,transparent)]",
  danger: "ring-[var(--border-danger)]",
};

const bannerSurfaceClasses: Record<AlertTone, string> = {
  neutral: "bg-surface-muted border-default",
  info: "bg-accent-soft border-[var(--accent-ring)]",
  success:
    "bg-status-success-soft border-[color:color-mix(in_srgb,var(--status-success)_22%,transparent)]",
  warning:
    "bg-status-warning-soft border-[color:color-mix(in_srgb,var(--status-warning)_25%,transparent)]",
  danger: "bg-status-danger-soft border-[var(--border-danger)]",
};

export interface AlertProps {
  tone?: AlertTone;
  size?: AlertSize;
  title?: ReactNode;
  children?: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

export function Alert({
  tone = "neutral",
  size = "md",
  title,
  children,
  icon,
  actions,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: AlertProps) {
  const IconComponent = toneIcons[tone];
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={twMerge(
        "flex w-full items-start gap-2.5 rounded-card bg-surface p-3 text-primary ring-1 ring-inset",
        size === "sm" && "min-h-[48px] items-center py-2.5",
        alertRingClasses[tone],
        className,
      )}
    >
      <span
        className={twMerge(
          "shrink-0 leading-none",
          size === "md" && "mt-0.5",
          toneIconColors[tone],
        )}
        aria-hidden="true"
      >
        {icon ?? <IconComponent className="h-4 w-4" />}
      </span>

      <div className="min-w-0 flex-1">
        {title && size === "md" && (
          <div className="text-base font-semibold text-primary">{title}</div>
        )}
        {children && (
          <div
            className={twMerge(
              "text-sm text-secondary",
              title && size === "md" && "mt-1",
            )}
          >
            {children}
          </div>
        )}
        {actions && (
          <div className="mt-3 flex flex-wrap items-center gap-2">{actions}</div>
        )}
      </div>

      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          iconLeft={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={onDismiss}
          aria-label={dismissLabel}
        />
      )}
    </div>
  );
}

export interface BannerProps {
  tone?: AlertTone;
  children: ReactNode;
  icon?: ReactNode;
  actions?: ReactNode;
  onDismiss?: () => void;
  dismissLabel?: string;
  className?: string;
}

export function Banner({
  tone = "neutral",
  children,
  icon,
  actions,
  onDismiss,
  dismissLabel = "Dismiss",
  className,
}: BannerProps) {
  const IconComponent = toneIcons[tone];
  const role = tone === "danger" || tone === "warning" ? "alert" : "status";

  return (
    <div
      role={role}
      className={twMerge(
        "flex min-h-[40px] w-full items-center gap-3 border-b px-6 py-2 text-sm text-primary",
        bannerSurfaceClasses[tone],
        className,
      )}
    >
      <span
        className={twMerge("shrink-0 leading-none", toneIconColors[tone])}
        aria-hidden="true"
      >
        {icon ?? <IconComponent className="h-4 w-4" />}
      </span>

      <div className="min-w-0 flex-1">{children}</div>

      {actions && (
        <div className="flex shrink-0 items-center gap-2">{actions}</div>
      )}

      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          iconOnly
          iconLeft={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          onClick={onDismiss}
          aria-label={dismissLabel}
        />
      )}
    </div>
  );
}

export default Alert;
