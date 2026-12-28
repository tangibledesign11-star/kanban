import { t } from "@lingui/core/macro";
import { useEffect, useRef } from "react";
import {
  ArrowRightCircle,
  Calendar,
  Copy,
  Link2,
  Tag,
  Trash2,
  Users,
} from "lucide-react";

export type CardContextMenuAction =
  | "members"
  | "move"
  | "labels"
  | "dueDate"
  | "copyLink"
  | "duplicate"
  | "delete";

interface CardContextMenuProps {
  x: number;
  y: number;
  onClose: () => void;
  onAction: (action: CardContextMenuAction) => void;
  canEdit: boolean;
}

const MENU_ITEMS: {
  action: CardContextMenuAction;
  label: string;
  icon: React.ReactNode;
  requiresEdit: boolean;
}[] = [
  {
    action: "members",
    label: t`Manage members`,
    icon: <Users className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
  {
    action: "move",
    label: t`Move to another list`,
    icon: <ArrowRightCircle className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
  {
    action: "labels",
    label: t`Add / edit label`,
    icon: <Tag className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
  {
    action: "dueDate",
    label: t`Set due date`,
    icon: <Calendar className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
  {
    action: "copyLink",
    label: t`Copy link to card`,
    icon: <Link2 className="h-4 w-4 shrink-0" />,
    requiresEdit: false,
  },
  {
    action: "duplicate",
    label: t`Duplicate card`,
    icon: <Copy className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
  {
    action: "delete",
    label: t`Delete card`,
    icon: <Trash2 className="h-4 w-4 shrink-0" />,
    requiresEdit: true,
  },
];

export function CardContextMenu({
  x,
  y,
  onClose,
  onAction,
  canEdit,
}: CardContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const items = MENU_ITEMS.filter((item) => !item.requiresEdit || canEdit);

  return (
    <div
      ref={menuRef}
      className="fixed z-[200] min-w-[200px] rounded-card border border-strong bg-surface-overlay p-1 shadow-overlay"
      style={{ left: x, top: y }}
    >
      {items.map(({ action, label, icon }) => (
        <button
          key={action}
          type="button"
          onClick={() => {
            onAction(action);
            onClose();
          }}
          className={`flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-left text-sm transition-colors ${
            action === "delete"
              ? "text-status-danger hover:bg-status-danger-soft"
              : "text-primary hover:bg-surface-hover"
          }`}
        >
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}
