import Link from "next/link";
import { twMerge } from "tailwind-merge";

import LoadingSpinner from "./LoadingSpinner";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "xs" | "sm" | "md" | "lg";
  isLoading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  href?: string;
  fullWidth?: boolean;
  openInNewTab?: boolean;
  iconOnly?: boolean;
}

const Button = ({
  children,
  size = "md",
  iconLeft,
  iconRight,
  isLoading,
  variant = "primary",
  href,
  fullWidth,
  openInNewTab,
  iconOnly,
  ...props
}: ButtonProps) => {
  const isDisabled = Boolean(props.disabled);
  const classes = twMerge(
    "inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors focus-visible:outline-none disabled:pointer-events-none",
    size === "xs" &&
      "h-control-xs rounded-[var(--radius-sm)] px-2 text-xs",
    size === "sm" &&
      "h-control-sm rounded-[var(--radius-md)] px-2.5 text-sm",
    size === "md" &&
      "h-control-md rounded-[var(--radius-md)] px-3 text-base",
    size === "lg" &&
      "h-control-lg rounded-[var(--radius-md)] px-4 text-base",
    fullWidth && "w-full",
    iconOnly && "p-0",
    iconOnly &&
      (size === "xs"
        ? "h-control-xs w-control-xs"
        : size === "sm"
          ? "h-control-sm w-control-sm"
          : size === "lg"
            ? "h-control-lg w-control-lg"
            : "h-control-md w-control-md"),
    variant === "primary" &&
      "border border-accent-edge bg-accent text-on-accent shadow-[inset_0_1px_0_0_rgba(255,255,255,0.16),0_1px_2px_0_rgba(0,0,0,0.12)] hover:border-accent-hover hover:bg-accent-hover active:border-accent-pressed active:bg-accent-pressed active:shadow-[inset_0_1px_2px_0_rgba(0,0,0,0.20)] focus-visible:ring-[3px] focus-visible:ring-accent-ring",
    variant === "secondary" &&
      "border border-control bg-surface text-primary shadow-flat hover:border-control-hover hover:bg-surface-muted active:bg-surface-pressed active:shadow-none focus-visible:border-accent focus-visible:ring-[3px] focus-visible:ring-accent-ring",
    variant === "danger" &&
      "border border-control bg-surface text-status-danger shadow-flat hover:border-danger hover:bg-status-danger-soft active:bg-status-danger-soft active:shadow-none focus-visible:border-status-danger focus-visible:ring-[3px] focus-visible:ring-danger-ring",
    variant === "ghost" &&
      "border border-transparent bg-transparent text-secondary shadow-none hover:bg-surface-hover hover:text-primary active:bg-surface-pressed active:text-secondary focus-visible:ring-[3px] focus-visible:ring-accent-ring",
    isDisabled && !isLoading && "opacity-[0.45]",
    isLoading && "cursor-wait",
  );

  const content = (
    <span className="relative flex items-center justify-center">
      {isLoading && (
        <span className="absolute">
          <LoadingSpinner size={size === "xs" ? "sm" : size} />
        </span>
      )}
      {iconOnly ? (
        <div
          className={twMerge(
            "flex items-center",
            isLoading ? "invisible" : "visible",
          )}
        >
          {iconLeft ?? iconRight}
        </div>
      ) : (
        <div
          className={twMerge(
            fullWidth
              ? "grid w-full grid-cols-[auto_1fr_auto] items-center gap-x-2"
              : "flex items-center",
            isLoading ? "invisible" : "visible",
          )}
        >
          {fullWidth && !iconLeft && iconRight && (
            <span className="col-start-1 opacity-0">{iconRight}</span>
          )}
          {iconLeft && (
            <span
              className={twMerge(
                fullWidth ? "col-start-1 justify-self-start" : "mr-2",
              )}
            >
              {iconLeft}
            </span>
          )}
          <span
            className={twMerge(
              fullWidth ? "col-start-2 justify-self-center text-center" : "",
            )}
          >
            {children}
          </span>
          {iconRight && (
            <span
              className={twMerge(
                fullWidth ? "col-start-3 justify-self-end" : "ml-1",
              )}
            >
              {iconRight}
            </span>
          )}
          {fullWidth && !iconRight && iconLeft && (
            <span className="col-start-3 opacity-0">{iconLeft}</span>
          )}
        </div>
      )}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={classes}
        target={openInNewTab ? "_blank" : undefined}
        rel={openInNewTab ? "noopener noreferrer" : undefined}
        {...(props as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      className={classes}
      disabled={Boolean(isLoading) || props.disabled}
      aria-busy={isLoading ? true : undefined}
      {...props}
    >
      {content}
    </button>
  );
};

export default Button;
