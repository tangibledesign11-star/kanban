import { Menu, Transition } from "@headlessui/react";
import { Fragment } from "react";
import { twMerge } from "tailwind-merge";

export interface DropdownItem {
  label: string;
  action?: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  selected?: boolean;
  danger?: boolean;
}

export default function Dropdown({
  items,
  children,
  disabled,
}: {
  items: DropdownItem[];
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <Menu as="div" className="relative inline-block text-left">
      <div>
        <Menu.Button
          disabled={disabled}
          className="flex h-control-sm w-control-sm items-center justify-center rounded-[var(--radius-sm)] text-secondary transition-colors hover:bg-surface-hover hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring disabled:cursor-not-allowed disabled:opacity-[0.45]"
        >
          {children}
        </Menu.Button>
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
        <Menu.Items className="isolate absolute right-0 z-[100] mt-1.5 w-56 origin-top-right rounded-[var(--radius-md)] border border-strong bg-surface p-1 shadow-floating focus:outline-none">
          <div className="flex flex-col">
            {items.map((item) => (
              <Menu.Item key={item.label} disabled={item.disabled}>
                {({ active }) => (
                  <button
                    type="button"
                    onClick={item.action}
                    disabled={item.disabled ?? !item.action}
                    className={twMerge(
                      "flex w-full items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-left text-sm transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-[0.45]",
                      item.danger
                        ? active
                          ? "bg-status-danger-soft text-status-danger"
                          : "text-status-danger hover:bg-status-danger-soft"
                        : item.selected
                          ? active
                            ? "bg-surface-hover font-medium text-accent"
                            : "bg-surface-selected font-medium text-accent"
                          : active
                            ? "bg-surface-hover text-primary"
                            : "text-primary hover:bg-surface-hover active:bg-surface-pressed",
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </button>
                )}
              </Menu.Item>
            ))}
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
