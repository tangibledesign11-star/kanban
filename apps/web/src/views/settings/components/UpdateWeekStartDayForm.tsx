import { t } from "@lingui/core/macro";
import { ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";

import { api } from "~/utils/api";

export default function UpdateWeekStartDayForm({
  workspacePublicId,
  weekStartDay,
  disabled = false,
}: {
  workspacePublicId: string;
  weekStartDay: number;
  disabled?: boolean;
}) {
  const utils = api.useUtils();
  const [value, setValue] = useState(weekStartDay);

  useEffect(() => {
    setValue(weekStartDay);
  }, [weekStartDay]);

  const updateWorkspace = api.workspace.update.useMutation({
    onSuccess: () => {
      if (workspacePublicId && workspacePublicId.length >= 12) {
        void utils.workspace.byId.invalidate({
          workspacePublicId,
        });
        void utils.workspace.all.invalidate();
      }
    },
  });

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (disabled) return;
    const newValue = Number(e.target.value);
    setValue(newValue);
    updateWorkspace.mutate({
      workspacePublicId,
      weekStartDay: newValue as 0 | 1 | 6,
    });
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex w-full max-w-[325px] items-center">
        <select
          value={value}
          onChange={handleChange}
          disabled={disabled || updateWorkspace.isPending}
          className="block h-control-md w-full appearance-none rounded-[var(--radius-md)] border border-control bg-input-bg bg-none pl-3 pr-8 text-sm text-primary shadow-flat transition-colors hover:border-control-hover focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent-ring disabled:opacity-50"
        >
          <option value={0}>{t`Sunday`}</option>
          <option value={1}>{t`Monday`}</option>
          <option value={6}>{t`Saturday`}</option>
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
