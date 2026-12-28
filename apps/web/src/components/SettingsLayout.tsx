import Link from "next/link";
import { useRouter } from "next/router";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { t } from "@lingui/core/macro";
import { env } from "next-runtime-env";
import { useEffect, useState } from "react";
import {
  Banknote,
  ChevronDown,
  Code2,
  Cpu,
  LayoutGrid,
  Plug,
  ShieldCheck,
  User,
  Zap,
} from "lucide-react";
import { usePermissions } from "~/hooks/usePermissions";
import { useWorkspace } from "~/providers/workspace";

interface SettingsLayoutProps {
  children: React.ReactNode;
  currentTab: string;
}

export function SettingsLayout({ children, currentTab }: SettingsLayoutProps) {
  const router = useRouter();
  const { workspace } = useWorkspace();
  const { canViewWorkspace, canEditWorkspace } = usePermissions();
  const [selectedTabIndex, setSelectedTabIndex] = useState(0);

  const isAdmin = workspace.role === "admin";

  const settingsTabs = [
    {
      key: "account",
      icon: <User className="h-4 w-4" />,
      label: t`Account`,
      condition: true,
    },
    {
      key: "workspace",
      icon: <LayoutGrid className="h-4 w-4" />,
      label: t`Workspace`,
      condition: canViewWorkspace,
    },
    {
      key: "permissions",
      icon: <ShieldCheck className="h-4 w-4" />,
      label: t`Permissions`,
      condition: isAdmin,
    },
    {
      key: "billing",
      label: t`Billing`,
      icon: <Banknote className="h-4 w-4" />,
      condition: env("NEXT_PUBLIC_KAN_ENV") === "cloud" && isAdmin,
    },
    {
      key: "api",
      icon: <Code2 className="h-4 w-4" />,
      label: t`API`,
      condition: true,
    },
    {
      key: "mcp",
      icon: <Cpu className="h-4 w-4" />,
      label: t`MCP`,
      condition: true,
    },
    {
      key: "webhooks",
      icon: <Zap className="h-4 w-4" />,
      label: t`Webhooks`,
      condition: isAdmin,
    },
    {
      key: "integrations",
      icon: <Plug className="h-4 w-4" />,
      label: t`Integrations`,
      condition: canEditWorkspace,
    },
  ];

  const availableTabs = settingsTabs.filter((tab) => tab.condition);

  // Update selected tab when currentTab prop changes
  useEffect(() => {
    const tabIndex = availableTabs.findIndex((tab) => tab.key === currentTab);
    if (tabIndex !== -1) {
      setSelectedTabIndex(tabIndex);
    }
  }, [currentTab, availableTabs]);

  const isTabActive = (tabKey: string) => {
    return currentTab === tabKey;
  };

  return (
    <div className="flex h-full w-full flex-col overflow-hidden">
      <div className="h-full max-h-[calc(100vdh-3rem)] overflow-y-auto md:max-h-[calc(100vdh-4rem)]">
        <div className="m-auto max-w-[1100px] px-5 py-6 md:px-28 md:py-12">
          <div className="mb-8 flex w-full justify-between">
            <h1 className="text-xl font-semibold tracking-tight text-primary">
              {t`Settings`}
            </h1>
          </div>

          <div className="focus:outline-none">
            <div className="sm:hidden">
              {/* Mobile dropdown */}
              <Listbox
                value={selectedTabIndex}
                onChange={(index) => {
                  const tabKey = availableTabs[index]?.key;
                  if (tabKey) {
                    void router.push(`/settings/${tabKey}`);
                  }
                }}
              >
                <div className="relative mb-4">
                  <ListboxButton className="w-full appearance-none rounded-[var(--radius-md)] border border-control bg-input-bg py-2 pl-3 pr-10 text-left text-sm text-primary shadow-flat transition-colors focus:outline-none focus:ring-[3px] focus:ring-accent-ring">
                    {availableTabs[selectedTabIndex]?.label ?? "Select a tab"}
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                    />
                  </ListboxButton>
                  <ListboxOptions className="absolute z-10 mt-1 w-full rounded-card border border-strong bg-surface-overlay p-1 text-sm shadow-overlay focus:outline-none">
                    {availableTabs.map((tab) => (
                      <ListboxOption
                        key={tab.key}
                        value={availableTabs.indexOf(tab)}
                        className="relative cursor-pointer select-none rounded-[var(--radius-md)] py-2 pl-3 pr-9 text-primary data-[focus]:bg-surface-hover data-[selected]:bg-accent-soft data-[selected]:text-accent"
                      >
                        {tab.label}
                      </ListboxOption>
                    ))}
                  </ListboxOptions>
                </div>
              </Listbox>
            </div>
            <div className="hidden sm:block">
              <div className="border-b border-default">
                <nav
                  aria-label="Tabs"
                  className="-mb-px flex space-x-6 focus:outline-none"
                >
                  {availableTabs.map((tab) => (
                    <Link
                      key={tab.key}
                      href={`/settings/${tab.key}`}
                      className={`whitespace-nowrap border-b-2 px-1 py-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${
                        isTabActive(tab.key)
                          ? "border-accent text-primary"
                          : "border-transparent text-secondary hover:border-strong hover:text-primary"
                      }`}
                    >
                      {tab.label}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
            <div className="pt-6 focus:outline-none">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
