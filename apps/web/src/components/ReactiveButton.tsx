import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { twMerge } from "tailwind-merge";

import type { KeyboardShortcut } from "~/providers/keyboard-shortcuts";
import { useIsMobile } from "~/hooks/useMediaQuery";
import { useKeyboardShortcut } from "~/providers/keyboard-shortcuts";

const Button: React.FC<{
  href: string;
  current: boolean;
  name: string;
  icon: LucideIcon;
  isCollapsed?: boolean;
  onCloseSideNav?: () => void;
  keyboardShortcut: KeyboardShortcut;
}> = ({
  href,
  current,
  name,
  icon: Icon,
  isCollapsed = false,
  keyboardShortcut,
  onCloseSideNav,
}) => {
  const isMobile = useIsMobile();
  const { keys: shortcutKeys } = useKeyboardShortcut(keyboardShortcut);

  const handleClick = () => {
    if (onCloseSideNav && isMobile) {
      onCloseSideNav();
    }
  };

  return (
    <Link
      href={href}
      onClick={handleClick}
      className={twMerge(
        "group flex h-[34px] items-center rounded-[var(--radius-md)] p-1.5 text-sm leading-6 transition-colors hover:bg-surface-hover hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring",
        isCollapsed ? "md:justify-center" : "justify-between",
        current
          ? "bg-surface-selected font-medium text-primary"
          : "bg-transparent font-normal text-secondary",
      )}
      title={isCollapsed ? name : undefined}
    >
      <div
        className={twMerge(
          "flex items-center",
          isCollapsed
            ? "justify-start gap-x-3 md:justify-center md:gap-x-0"
            : "gap-x-2.5",
        )}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className={twMerge(isCollapsed && "md:hidden")}>{name}</span>
      </div>
      {!isCollapsed && (
        <div className="hidden md:group-hover:inline-flex">{shortcutKeys}</div>
      )}
    </Link>
  );
};

export default Button;
