import { Fragment } from "react";
import { Menu, Transition } from "@headlessui/react";
import { MoreVertical } from "lucide-react";

export default function MemberDropdown() {
  return (
    <Menu as="div" className="relative inline-block text-left">
      <div>
        <Menu.Button
          type="button"
          className="inline-flex h-control-sm w-control-sm items-center justify-center rounded-full bg-transparent text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
        >
          <span className="sr-only">Open options</span>
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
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
        <Menu.Items className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-card border border-strong bg-surface-overlay p-1 shadow-overlay focus:outline-none">
          <div className="flex flex-col">
            <Menu.Item>
              <button
                className="flex items-center rounded-[var(--radius-md)] px-3 py-2 text-left text-xs font-medium text-status-danger transition-colors hover:bg-status-danger-soft"
              >
                Remove
              </button>
            </Menu.Item>
          </div>
        </Menu.Items>
      </Transition>
    </Menu>
  );
}
