import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, Transition } from "@headlessui/react";
import { t } from "@lingui/core/macro";
import { useTheme } from "next-themes";
import { User } from "lucide-react";
import { Fragment } from "react";
import { twMerge } from "tailwind-merge";

import { authClient } from "@kan/auth/client";

import { env } from "~/env";
import { useIsMobile } from "~/hooks/useMediaQuery";
import { useKeyboardShortcuts } from "~/providers/keyboard-shortcuts";
import { useModal } from "~/providers/modal";
import { getAvatarUrl } from "~/utils/helpers";

interface UserMenuProps {
  imageUrl: string | undefined;
  displayName: string | undefined;
  email: string;
  isLoading: boolean;
  isCollapsed?: boolean;
  onCloseSideNav?: () => void;
}

export default function UserMenu({
  imageUrl,
  email,
  displayName,
  isLoading,
  isCollapsed = false,
  onCloseSideNav,
}: UserMenuProps) {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { openModal } = useModal();
  const { openLegend } = useKeyboardShortcuts();
  const isMobile = useIsMobile();

  const handleLogout = async () => {
    if (onCloseSideNav && isMobile) {
      onCloseSideNav();
    }
    await authClient.signOut();
    router.push("/login");
  };

  const handleLinkClick = () => {
    if (onCloseSideNav && isMobile) {
      onCloseSideNav();
    }
  };

  const handleModalOpen = (modalType: string) => {
    if (onCloseSideNav && isMobile) {
      onCloseSideNav();
    }
    openModal(modalType);
  };

  const avatarUrl = imageUrl ? getAvatarUrl(imageUrl) : null;

  return (
    <Menu as="div" className="relative inline-block w-full text-left">
      <div>
        {isLoading ? (
          <div className={twMerge(!isCollapsed && "flex")}>
            <div className="h-[30px] w-[30px] animate-pulse rounded-full bg-surface-hover" />
            <div
              className={twMerge(
                "mx-2 h-[30px] w-[175px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
                isCollapsed && "md:hidden",
              )}
            />
          </div>
        ) : (
          <Menu.Button
            className="flex w-full items-center rounded-[var(--radius-md)] p-1.5 text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
            title={isCollapsed ? (displayName || email) : undefined}
          >
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                className="rounded-full bg-surface-muted ring-1 ring-inset ring-default"
                width={24}
                height={24}
                alt=""
              />
            ) : (
              <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-soft text-accent ring-1 ring-inset ring-[var(--accent-ring)]">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            )}
            <span
              className={twMerge(
                "mx-2 truncate text-sm text-primary",
                isCollapsed && "md:hidden",
              )}
            >
              {displayName || email}
            </span>
          </Menu.Button>
        )}
      </div>

      <Transition
        as={Fragment}
        enter="transition ease-out duration-100"
        enterFrom="transform opacity-0 scale-95"
        enterTo="transform opacity-100 scale-100"
        leave="transition ease-in duration-75"
        leaveFrom="transform opacity-100 scale-100"
        leaveTo="transform opacity-0 scale-95"
      >
        <Menu.Items
          className={twMerge(
            "absolute bottom-[40px] z-20 mt-2 origin-top-left rounded-[var(--radius-md)] border border-strong bg-surface shadow-floating focus:outline-none",
            isCollapsed ? "left-0 w-48" : "left-0 w-full",
          )}
        >
          <div className="flex flex-col text-primary">
            <div className="p-1">
              <div className="flex w-full items-center px-2.5 py-1.5 text-left text-xs font-medium text-subtle">
                <span>{t`Theme`}</span>
              </div>
              <Menu.Item>
                <button
                  type="button"
                  onClick={() => setTheme("system")}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  <span
                    className={twMerge(
                      theme === "system" ? "visible" : "invisible",
                      "mr-3 h-1.5 w-1.5 rounded-full bg-accent",
                    )}
                  />
                  {t`System`}
                </button>
              </Menu.Item>
              <Menu.Item>
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  <span
                    className={twMerge(
                      theme === "dark" ? "visible" : "invisible",
                      "mr-3 h-1.5 w-1.5 rounded-full bg-accent",
                    )}
                  />
                  {t`Dark`}
                </button>
              </Menu.Item>
              <Menu.Item>
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  <span
                    className={twMerge(
                      theme === "light" ? "visible" : "invisible",
                      "mr-3 h-1.5 w-1.5 rounded-full bg-accent",
                    )}
                  />
                  {t`Light`}
                </button>
              </Menu.Item>
            </div>
            <div className="border-t border-default p-1">
              <Menu.Item>
                <button
                  type="button"
                  onClick={() => {
                    if (onCloseSideNav && isMobile) {
                      onCloseSideNav();
                    }
                    openLegend();
                  }}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  {t`Shortcuts`}
                </button>
              </Menu.Item>
              <Menu.Item>
                <Link
                  href="mailto:support@kan.bn"
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleLinkClick}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  {t`Support`}
                </Link>
              </Menu.Item>
              <Menu.Item>
                <Link
                  href="https://docs.kan.bn"
                  target="_blank"
                  rel="noreferrer"
                  onClick={handleLinkClick}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  {t`Documentation`}
                </Link>
              </Menu.Item>
              <Menu.Item>
                <button
                  type="button"
                  onClick={() => handleModalOpen("NEW_FEEDBACK")}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-primary transition-colors hover:bg-surface-hover active:bg-surface-pressed"
                >
                  {t`Feedback`}
                </button>
              </Menu.Item>
            </div>
            <div className="border-t border-default p-1">
              <Menu.Item>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-xs text-status-danger transition-colors hover:bg-status-danger-soft active:bg-status-danger-soft"
                >
                  {t`Logout`}
                </button>
              </Menu.Item>
            </div>
            {env.NEXT_PUBLIC_APP_VERSION && (
              <div className="border-t border-default p-1">
                <Menu.Item>
                  <Link
                    href={
                      env.NEXT_PUBLIC_APP_VERSION.includes("+")
                        ? `https://github.com/kanbn/kan/commit/${env.NEXT_PUBLIC_APP_VERSION.split("+")[1]}`
                        : `https://github.com/kanbn/kan/releases/tag/v${env.NEXT_PUBLIC_APP_VERSION}`
                    }
                    target="_blank"
                    rel="noreferrer"
                    onClick={handleLinkClick}
                    className="flex w-full items-center justify-center rounded-[var(--radius-sm)] px-2.5 py-1.5 text-center text-xs text-subtle transition-colors hover:bg-surface-hover hover:text-primary"
                  >
                    Version: {env.NEXT_PUBLIC_APP_VERSION}
                  </Link>
                </Menu.Item>
              </div>
            )}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
