import { t } from "@lingui/core/macro";
import type { Locale as DateFnsLocale } from "date-fns";
import { format } from "date-fns";
import { MoreHorizontal } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Badge, { CodeChip } from "~/components/Badge";
import Dropdown from "~/components/Dropdown";
import { useLocalisation } from "~/hooks/useLocalisation";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

interface TableRowProps {
  publicId?: string;
  name?: string;
  url?: string;
  events?: string[];
  active?: boolean;
  createdAt?: Date | null;
  dateLocale?: DateFnsLocale;
  isLastRow?: boolean;
  showSkeleton?: boolean;
  onEdit?: () => void;
  onTest?: () => void;
  onDelete?: () => void;
}

function formatEvents(events: string[]) {
  return events
    .map((e) => e.replace("card.", ""))
    .join(", ");
}

function formatDate(date?: Date | null, locale?: DateFnsLocale) {
  if (!date) return "Never";
  return format(date, "MMM d, yyyy", { locale });
}

function TableRow({
  publicId,
  name,
  url,
  events,
  active,
  createdAt,
  dateLocale,
  isLastRow,
  showSkeleton,
  onEdit,
  onTest,
  onDelete,
}: TableRowProps) {
  return (
    <tr className="bg-surface transition-colors hover:bg-surface-hover active:bg-surface-pressed">
      <td className={twMerge("w-[25%]", isLastRow ? "rounded-bl-card" : "")}>
        <div className="flex items-center p-4">
          <div className="ml-2 min-w-0 flex-1">
            <p
              className={twMerge(
                "mr-2 text-sm font-medium text-primary",
                showSkeleton &&
                  "h-3 w-[125px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
              )}
            >
              {name}
            </p>
          </div>
        </div>
      </td>
      <td className="w-[30%] px-3 py-4">
        {showSkeleton ? (
          <div className="h-3 w-[180px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover" />
        ) : (
          <div className="flex items-center gap-1.5" title={url}>
            <span className="shrink-0 rounded-[var(--radius-sm)] bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-mono text-accent">
              POST
            </span>
            <span className="truncate font-mono text-xs tracking-mono text-secondary">
              {url}
            </span>
          </div>
        )}
      </td>
      <td className="w-[20%] px-3 py-4">
        {showSkeleton ? (
          <div className="h-3 w-[100px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover" />
        ) : (
          events && <CodeChip>{formatEvents(events)}</CodeChip>
        )}
      </td>
      <td className="w-[10%] px-3 py-4">
        {showSkeleton ? (
          <span className="inline-flex h-5 w-[56px] animate-pulse items-center rounded-full bg-surface-hover" />
        ) : (
          <Badge
            size="sm"
            tone={active ? "success" : "neutral"}
            value={active ? t`Active` : t`Inactive`}
          />
        )}
      </td>
      <td className="w-[10%] px-3 py-4">
        <p
          className={twMerge(
            "text-sm text-secondary",
            showSkeleton &&
              "h-3 w-[80px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
          )}
        >
          {formatDate(createdAt, dateLocale)}
        </p>
      </td>
      <td
        className={twMerge(
          "w-[5%] min-w-[50px]",
          isLastRow && "rounded-br-card",
        )}
      >
        {!showSkeleton && (
          <div className="flex w-full items-center justify-center px-3">
            <div className="relative z-50">
              <Dropdown
                items={[
                  {
                    label: t`Edit`,
                    action: () => onEdit?.(),
                  },
                  {
                    label: t`Test`,
                    action: () => onTest?.(),
                  },
                  {
                    label: t`Delete`,
                    action: () => onDelete?.(),
                    danger: true,
                  },
                ]}
              >
                <MoreHorizontal
                  size={20}
                  className="text-secondary hover:text-primary"
                />
              </Dropdown>
            </div>
          </div>
        )}
      </td>
    </tr>
  );
}

interface WebhookListProps {
  workspacePublicId: string;
}

export default function WebhookList({ workspacePublicId }: WebhookListProps) {
  const { openModal, setModalState } = useModal();
  const { showPopup } = usePopup();
  const { dateLocale } = useLocalisation();

  const { data: webhooks, isLoading } = api.webhook.list.useQuery({
    workspacePublicId,
  });

  const testWebhookMutation = api.webhook.test.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        showPopup({ header: t`Test sent`, message: t`Test webhook sent successfully!`, icon: "success" });
      } else {
        showPopup({
          header: t`Test failed`,
          message: result.error || t`Webhook test failed`,
          icon: "error",
        });
      }
    },
    onError: (error) => {
      showPopup({
        header: t`Unable to test webhook`,
        message: error.message || t`Failed to test webhook`,
        icon: "error",
      });
    },
  });

  if (!isLoading && (!webhooks || webhooks.length === 0)) {
    return (
      <div className="mt-6 rounded-card border border-dashed border-strong bg-surface-muted p-8 text-center">
        <p className="text-sm text-secondary">
          {t`No webhooks configured. Add a webhook to receive notifications.`}
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6 flow-root">
      <div className="overflow-x-auto overflow-y-visible">
        <div className="inline-block min-w-full py-2 pb-12 align-middle">
          <div className="relative h-full rounded-card border border-default bg-surface shadow-flat">
            <table className="min-w-[700px] divide-y divide-[var(--border-default)]">
              <thead className="rounded-t-card bg-surface-muted">
                <tr>
                  <th
                    scope="col"
                    className="w-[25%] rounded-tl-card py-3 pl-4 pr-3 text-left text-xs font-medium text-secondary sm:pl-6"
                  >
                    {t`Name`}
                  </th>
                  <th
                    scope="col"
                    className="w-[30%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    {t`URL`}
                  </th>
                  <th
                    scope="col"
                    className="w-[20%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    {t`Events`}
                  </th>
                  <th
                    scope="col"
                    className="w-[10%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    {t`Status`}
                  </th>
                  <th
                    scope="col"
                    className="w-[10%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    {t`Created`}
                  </th>
                  <th
                    scope="col"
                    className="w-[5%] rounded-tr-card px-3 py-3 text-center text-xs font-medium text-secondary"
                  >
                    {/* Actions column */}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] bg-surface">
                {!isLoading &&
                  webhooks?.map((webhook, index) => (
                    <TableRow
                      key={webhook.publicId}
                      publicId={webhook.publicId}
                      name={webhook.name}
                      url={webhook.url}
                      events={webhook.events}
                      active={webhook.active}
                      createdAt={webhook.createdAt}
                      dateLocale={dateLocale}
                      isLastRow={index === webhooks.length - 1}
                      onEdit={() => {
                        setModalState("EDIT_WEBHOOK", {
                          publicId: webhook.publicId,
                          name: webhook.name,
                          url: webhook.url,
                          events: webhook.events,
                          active: webhook.active,
                        });
                        openModal("EDIT_WEBHOOK", webhook.publicId, webhook.name);
                      }}
                      onTest={() => {
                        testWebhookMutation.mutate({
                          workspacePublicId,
                          webhookPublicId: webhook.publicId,
                        });
                      }}
                      onDelete={() => {
                        openModal("DELETE_WEBHOOK", webhook.publicId, webhook.name);
                      }}
                    />
                  ))}

                {isLoading && (
                  <>
                    <TableRow showSkeleton />
                    <TableRow showSkeleton />
                    <TableRow showSkeleton isLastRow />
                  </>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
