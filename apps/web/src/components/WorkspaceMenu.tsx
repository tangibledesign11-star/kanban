import { useRouter } from "next/navigation";
import { Button, Menu, Transition } from "@headlessui/react";
import { t } from "@lingui/core/macro";
import { env } from "next-runtime-env";
import { Fragment, useState } from "react";
import { Check, Search } from "lucide-react";
import { twMerge } from "tailwind-merge";

import { useKeyboardShortcut } from "~/providers/keyboard-shortcuts";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";
import Badge from "./Badge";
import CommandPallette from "./CommandPallette";
import { Tooltip } from "./Tooltip";

export default function WorkspaceMenu({
  isCollapsed = false,
}: {
  isCollapsed?: boolean;
}) {
  const { workspace, isLoading, availableWorkspaces, switchWorkspace } =
    useWorkspace();
  const { openModal } = useModal();
  const { data: hasPartnerSlot } =
    api.workspace.hasAvailablePartnerSlot.useQuery();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const { tooltipContent: commandPaletteShortcutTooltipContent } =
    useKeyboardShortcut({
      type: "PRESS",
      stroke: {
        key: "k",
        modifiers: ["META"],
      },
      action: () => setIsOpen(true),
      description: t`Open command menu`,
      group: "GENERAL",
    });

  return (
    <>
      <CommandPallette isOpen={isOpen} onClose={() => setIsOpen(false)} />
      <Menu as="div" className="relative inline-block w-full pb-3 text-left">
        <div>
          {isLoading ? (
            <div className={twMerge("mb-1 flex", isCollapsed && "md:p-1.5")}>
              <div className="h-6 w-6 animate-pulse rounded-[var(--radius-sm)] bg-surface-hover" />
              <div
                className={twMerge(
                  "ml-2 h-6 w-[150px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
                  isCollapsed && "md:hidden",
                )}
              />
            </div>
          ) : (
            <div
              className={twMerge(
                "flex items-center justify-start gap-1",
                isCollapsed && "md:flex-col-reverse md:items-center",
              )}
            >
              <Menu.Button
                className={twMerge(
                  "mb-1 flex h-[34px] min-w-0 flex-1 items-center justify-start rounded-[var(--radius-md)] p-1.5 transition-colors hover:bg-surface-hover active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring",
                  isCollapsed &&
                    "md:mb-1.5 md:h-9 md:w-9 md:flex-none md:justify-center md:p-0",
                )}
                title={isCollapsed ? workspace.name : undefined}
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-accent text-on-accent">
                  <span className="text-xs font-semibold leading-none">
                    {workspace.name.charAt(0).toUpperCase()}
                  </span>
                </span>
                <span
                  className={twMerge(
                    "ml-2 min-w-0 flex-1 truncate text-left text-sm font-medium text-primary",
                    isCollapsed && "md:hidden",
                  )}
                >
                  {workspace.name}
                </span>
                {workspace.plan === "pro" && (
                  <Badge
                    value="Pro"
                    tone="accent"
                    size="sm"
                    plain
                    className={twMerge("ml-2", isCollapsed && "md:hidden")}
                  />
                )}
              </Menu.Button>
              <Tooltip content={commandPaletteShortcutTooltipContent}>
                <Button
                  className={twMerge(
                    "mb-1 inline-flex h-[34px] w-[34px] flex-shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-control bg-surface p-0 text-secondary shadow-flat transition-colors hover:border-control-hover hover:bg-surface-muted hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring",
                    isCollapsed && "md:mb-2 md:h-9 md:w-9",
                  )}
                  onClick={() => setIsOpen(true)}
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                </Button>
              </Tooltip>
            </div>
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
              "absolute left-0 z-20 origin-top-left rounded-[var(--radius-md)] border border-strong bg-surface shadow-floating focus:outline-none",
              isCollapsed ? "w-48" : "w-full",
            )}
          >
            <div className="p-1">
              {availableWorkspaces.map((availableWorkspace) => (
                <div key={availableWorkspace.publicId} className="flex">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        type="button"
                        onClick={() => switchWorkspace(availableWorkspace)}
                        className={twMerge(
                          "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-sm text-primary transition-colors active:bg-surface-pressed",
                          active ? "bg-surface-hover" : "hover:bg-surface-hover",
                        )}
                      >
                        <div className="flex min-w-0 flex-1 items-center">
                          <span className="inline-flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-[5px] bg-accent text-on-accent">
                            <span className="text-xs font-semibold leading-none">
                              {availableWorkspace.name.charAt(0).toUpperCase()}
                            </span>
                          </span>
                          <span className="ml-2 truncate text-xs font-medium">
                            {availableWorkspace.name}
                          </span>
                        </div>
                        {workspace.publicId === availableWorkspace.publicId && (
                          <Check
                            className="h-4 w-4 text-accent"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    )}
                  </Menu.Item>
                </div>
              ))}
            </div>
            <div className="border-t border-default p-1">
              <Menu.Item>
                {({ active }) => (
                  <button
                    type="button"
                    onClick={() => {
                      if (env("NEXT_PUBLIC_KAN_ENV") !== "cloud") {
                        openModal("NEW_WORKSPACE");
                      } else if (hasPartnerSlot) {
                        router.push(
                          `/onboarding/workspace?partner=1&returnUrl=${encodeURIComponent(window.location.pathname)}`,
                        );
                      } else {
                        router.push(
                          `/onboarding/select-plan?returnUrl=${encodeURIComponent(window.location.pathname)}`,
                        );
                      }
                    }}
                    className={twMerge(
                      "flex w-full items-center justify-between rounded-[var(--radius-sm)] px-2.5 py-2 text-left text-xs text-primary transition-colors active:bg-surface-pressed",
                      active ? "bg-surface-hover" : "hover:bg-surface-hover",
                    )}
                  >
                    {t`Create workspace`}
                  </button>
                )}
              </Menu.Item>
            </div>
          </Menu.Items>
        </Transition>
      </Menu>
    </>
  );
}
