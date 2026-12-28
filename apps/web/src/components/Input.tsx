import React, { forwardRef, useState } from "react";
import ContentEditable from "react-contenteditable";
import { Eye, EyeOff } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  contentEditable?: boolean;
  prefix?: string;
  iconRight?: React.ReactNode;
  minHeight?: number;
  value?: string;
  errorMessage?: string;
  className?: string;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
  type?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      contentEditable,
      errorMessage,
      prefix,
      value,
      onChange,
      onKeyDown,
      iconRight,
      className,
      type = "text",
      ...props
    },
    ref,
  ) => {
    const [showPassword, setShowPassword] = useState(false);

    const hasError = Boolean(errorMessage);
    const isDisabled = Boolean(props.disabled);

    if (contentEditable) {
      return (
        <div className="flex w-full flex-col gap-1">
          <ContentEditable
            placeholder={props.placeholder}
            html={value ?? ""}
            onChange={onChange}
            onKeyDown={onKeyDown}
            disabled={isDisabled}
            className={twMerge(
              "block min-h-[88px] w-full cursor-text overflow-y-auto rounded-[var(--radius-md)] border px-3 py-2 text-base text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors focus-visible:outline-none",
              hasError
                ? "border-danger bg-status-danger-soft hover:border-status-danger focus:border-status-danger focus:bg-input-bg-focus focus:ring-[3px] focus:ring-danger-ring"
                : "border-control bg-input-bg hover:border-control-hover hover:bg-input-bg-hover focus:border-accent focus:bg-input-bg-focus focus:ring-[3px] focus:ring-accent-ring",
              isDisabled &&
                "cursor-not-allowed border-transparent bg-input-bg-disabled opacity-70 shadow-none",
              props.readOnly &&
                "bg-input-bg-disabled text-secondary hover:border-control hover:bg-input-bg-disabled",
              className,
            )}
          />
          {errorMessage && (
            <div className="text-xs text-status-danger" role="alert">
              {errorMessage}
            </div>
          )}
        </div>
      );
    }

    return (
      <div className="flex w-full flex-col gap-1">
        <div className="relative flex">
          {prefix && (
            <div
              className={twMerge(
                "flex h-control-md shrink-0 items-center rounded-l-[var(--radius-md)] border border-r-0 bg-surface-muted px-3 text-sm text-secondary",
                hasError ? "border-danger" : "border-control",
                isDisabled && "opacity-70",
              )}
            >
              {prefix}
            </div>
          )}
          <input
            ref={ref}
            value={value}
            onChange={onChange}
            type={type === "password" && showPassword ? "text" : type}
            aria-invalid={hasError ? true : undefined}
            className={twMerge(
              "block h-control-md w-full rounded-[var(--radius-md)] border px-3 py-1.5 text-sm text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors placeholder:text-placeholder focus:outline-none",
              hasError
                ? "border-danger bg-status-danger-soft hover:border-status-danger focus:border-status-danger focus:bg-input-bg-focus focus:ring-[3px] focus:ring-danger-ring"
                : "border-control bg-input-bg hover:border-control-hover hover:bg-input-bg-hover focus:border-accent focus:bg-input-bg-focus focus:ring-[3px] focus:ring-accent-ring",
              "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-input-bg-disabled disabled:opacity-70 disabled:shadow-none",
              "read-only:bg-input-bg-disabled read-only:text-secondary read-only:hover:border-control read-only:hover:bg-input-bg-disabled",
              prefix && "rounded-l-none",
              (type === "password" || iconRight) && "pr-9",
              className,
            )}
            onKeyDown={onKeyDown}
            {...props}
          />
          {type === "password" && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-[var(--radius-sm)] p-1 text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
              tabIndex={-1}
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          )}
          {iconRight && type !== "password" && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 leading-[0] text-secondary">
              {iconRight}
            </div>
          )}
        </div>
        {errorMessage && (
          <div className="text-xs text-status-danger" role="alert">
            {errorMessage}
          </div>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";

export default Input;
