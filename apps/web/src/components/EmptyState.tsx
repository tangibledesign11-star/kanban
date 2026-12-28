import type { ReactNode } from "react";
import { twMerge } from "tailwind-merge";

export interface EmptyStateProps {
  icon: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  primaryAction?: ReactNode;
  secondaryAction?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  primaryAction,
  secondaryAction,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={twMerge(
        "flex flex-col items-center justify-center px-4 py-10 text-center",
        className,
      )}
    >
      <div
        className="mb-4 flex h-10 w-10 items-center justify-center rounded-[var(--radius-lg)] bg-surface text-secondary shadow-raised ring-1 ring-inset ring-default"
        aria-hidden="true"
      >
        {icon}
      </div>

      <h3 className="text-base font-semibold text-primary">{title}</h3>

      {description && (
        <p className="mt-1.5 max-w-[380px] text-sm text-secondary">
          {description}
        </p>
      )}

      {(primaryAction || secondaryAction) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {primaryAction}
          {secondaryAction}
        </div>
      )}
    </div>
  );
}

export default EmptyState;
