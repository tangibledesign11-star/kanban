import { Menu, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { twMerge } from "tailwind-merge";

interface Item {
  key: string;
  value: string;
  selected: boolean;
  leftIcon?: React.ReactNode;
}

interface Group {
  key: string;
  label: string;
  icon: React.ReactNode;
  items: Item[];
}

interface CheckboxDropdownProps {
  children: React.ReactNode;
  items?: Item[];
  groups?: Group[];
  createNewItemLabel?: string;
  menuSpacing?: "sm" | "md" | "lg";
  position?: "left" | "right";
  handleSelect: (
    groupKey: string | null,
    item: { key: string; value: string },
  ) => void;
  handleEdit?: (key: string) => void;
  handleCreate?: () => void;
  asChild?: boolean;
  disabled?: boolean;
}

export const checkboxClasses =
  "h-4 w-4 shrink-0 cursor-pointer rounded-[5px] border border-mark bg-input-bg text-accent shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-mark-hover checked:border-accent checked:bg-accent checked:hover:border-accent-hover checked:hover:bg-accent-hover focus:outline-none focus:ring-[3px] focus:ring-accent-ring focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-[0.45]";

export const radioClasses =
  "h-4 w-4 shrink-0 cursor-pointer rounded-full border border-mark bg-input-bg text-accent shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-mark-hover checked:border-accent checked:bg-accent checked:hover:border-accent-hover checked:hover:bg-accent-hover focus:outline-none focus:ring-[3px] focus:ring-accent-ring focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-[0.45]";

export default function CheckboxDropdown({
  children,
  items,
  groups,
  createNewItemLabel = "Create new",
  menuSpacing = "sm",
  position = "left",
  handleSelect,
  handleEdit,
  handleCreate,
  asChild = true,
  disabled = false,
}: CheckboxDropdownProps) {
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

  const menuSpacingClass = {
    sm: "top-[26px]",
    md: "top-[32px]",
    lg: "top-[38px]",
  };

  const renderMenuItems = (items: Item[], groupKey: string | null) => (
    <>
      {items.length > 0 ? (
        items.map((item) => (
          <Menu.Item key={item.key}>
            <div
              className="group flex cursor-pointer items-center rounded-[var(--radius-sm)] p-2 transition-colors hover:bg-surface-hover"
              onClick={(e) => {
                e.preventDefault();
                handleSelect(groupKey, { key: item.key, value: item.value });
              }}
            >
              <input
                id={item.key}
                name={item.key}
                type="checkbox"
                className={checkboxClasses}
                onClick={(event) => event.stopPropagation()}
                onChange={() =>
                  handleSelect(groupKey, { key: item.key, value: item.value })
                }
                checked={item.selected}
              />
              {item.leftIcon && (
                <span className="ml-2.5 flex items-center">{item.leftIcon}</span>
              )}
              <label
                htmlFor={item.key}
                className="ml-2.5 cursor-pointer text-xs text-primary"
              >
                {item.value}
              </label>
              {handleEdit && (
                <button
                  type="button"
                  className="invisible ml-auto rounded-[var(--radius-sm)] p-0.5 text-secondary hover:bg-surface-pressed hover:text-primary group-hover:visible"
                  onClick={(event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    handleEdit(item.key);
                  }}
                >
                  <MoreHorizontal size={16} />
                </button>
              )}
            </div>
          </Menu.Item>
        ))
      ) : (
        !handleCreate && (
          <div className="flex items-center p-2 text-xs text-secondary">
            No items
          </div>
        )
      )}
      {handleCreate && (
        <button
          type="button"
          className="flex w-full items-center rounded-[var(--radius-sm)] p-2 text-xs text-secondary transition-colors hover:bg-surface-hover hover:text-primary"
          onClick={(e) => {
            e.preventDefault();
            handleCreate();
          }}
        >
          <Plus size={16} className="mr-1.5" />
          {createNewItemLabel}
        </button>
      )}
    </>
  );

  return (
    <Menu
      as="div"
      className="relative flex w-full flex-wrap items-center text-left"
    >
      <>
        <Menu.Button
          as={asChild ? "div" : undefined}
          disabled={disabled}
          className="h-full w-full cursor-pointer focus-visible:outline-none disabled:cursor-not-allowed"
        >
          {children}
        </Menu.Button>

        <Transition
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
          afterLeave={() => setSelectedGroup(null)}
        >
          <Menu.Items
            className={twMerge(
              "absolute z-50 mt-1 w-56 origin-top-left rounded-[var(--radius-md)] border border-strong bg-surface shadow-floating focus:outline-none",
              position === "left" ? "left-0" : "right-0",
              menuSpacingClass[menuSpacing],
            )}
          >
            <div className="max-h-[350px] overflow-y-auto p-1">
              {!selectedGroup ? (
                <>
                  {items && renderMenuItems(items, null)}

                  {groups?.map((group) => (
                    <Menu.Item key={group.key}>
                      <div
                        className="flex cursor-pointer items-center rounded-[var(--radius-sm)] p-2 transition-colors hover:bg-surface-hover"
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedGroup(group.key);
                        }}
                      >
                        <span className="mr-2 text-secondary">{group.icon}</span>
                        <span className="pointer-events-none text-xs text-primary">
                          {group.label}
                        </span>
                      </div>
                    </Menu.Item>
                  ))}
                </>
              ) : (
                <>
                  {groups?.find((g) => g.key === selectedGroup)?.items &&
                    renderMenuItems(
                      groups.find((g) => g.key === selectedGroup)?.items || [],
                      selectedGroup,
                    )}
                </>
              )}
            </div>
          </Menu.Items>
        </Transition>
      </>
    </Menu>
  );
}
