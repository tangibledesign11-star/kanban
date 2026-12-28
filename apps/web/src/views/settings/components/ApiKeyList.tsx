import { useQuery } from "@tanstack/react-query";
import { MoreHorizontal } from "lucide-react";
import { twMerge } from "tailwind-merge";

import { authClient } from "@kan/auth/client";

import { CodeChip } from "~/components/Badge";
import Dropdown from "~/components/Dropdown";
import { useModal } from "~/providers/modal";

export default function ApiKeyList() {
  const { openModal } = useModal();

  const { data, isLoading } = useQuery({
    queryKey: ["apiKeys"],
    queryFn: () => authClient.apiKey.list(),
  });

  const TableRow = ({
    keyId,
    keyName,
    keyStart,
    createdAt,
    lastRequest,
    isLastRow,
    showSkeleton,
  }: {
    keyId?: string;
    keyName?: string | null | undefined;
    keyStart?: string | null | undefined;
    createdAt?: Date | null;
    lastRequest?: Date | null;
    isLastRow?: boolean | undefined;
    showSkeleton?: boolean | undefined;
  }) => {
    const formatDate = (date?: Date | string | null) => {
      if (!date) return "Never";
      const dateObj = date instanceof Date ? date : new Date(date);
      return dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    };

    return (
      <tr className="bg-surface transition-colors hover:bg-surface-hover active:bg-surface-pressed">
        <td className={twMerge("w-[30%]", isLastRow ? "rounded-bl-card" : "")}>
          <div className="flex items-center p-4">
            <div className="ml-2 min-w-0 flex-1">
              <p
                className={twMerge(
                  "mr-2 text-sm font-medium text-primary",
                  showSkeleton &&
                    "h-3 w-[125px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
                )}
              >
                {keyName}
              </p>
            </div>
          </div>
        </td>
        <td className="w-[20%] px-3 py-4">
          <p
            className={twMerge(
              "text-sm text-secondary",
              showSkeleton &&
                "h-3 w-[80px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
            )}
          >
            {formatDate(createdAt)}
          </p>
        </td>
        <td className="w-[20%] px-3 py-4">
          <p
            className={twMerge(
              "text-sm text-secondary",
              showSkeleton &&
                "h-3 w-[80px] animate-pulse rounded-[var(--radius-sm)] bg-surface-hover",
            )}
          >
            {formatDate(lastRequest)}
          </p>
        </td>
        <td className="w-[25%] px-3 py-4">
          {showSkeleton ? (
            <span className="inline-flex h-5 w-[64px] animate-pulse items-center rounded-[var(--radius-sm)] bg-surface-hover" />
          ) : (
            <CodeChip>{keyStart}...</CodeChip>
          )}
        </td>
        <td
          className={twMerge(
            "w-[5%] min-w-[50px]",
            isLastRow && "rounded-br-card",
          )}
        >
          <div className="flex w-full items-center justify-center px-3">
            <div className="relative z-50">
              <Dropdown
                items={[
                  {
                    label: "Revoke",
                    action: () =>
                      openModal("REVOKE_API_KEY", keyId, keyName ?? ""),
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
        </td>
      </tr>
    );
  };

  if (!isLoading && (!data?.data || data.data.length === 0)) {
    return null;
  }

  return (
    <div className="mt-6 flow-root">
      <div className="overflow-x-auto overflow-y-visible">
        <div className="inline-block min-w-full py-2 pb-12 align-middle">
          <div className="relative h-full rounded-card border border-default bg-surface shadow-flat">
            <table className="min-w-[600px] divide-y divide-[var(--border-default)]">
              <thead className="rounded-t-card bg-surface-muted">
                <tr>
                  <th
                    scope="col"
                    className="w-[30%] rounded-tl-card py-3 pl-4 pr-3 text-left text-xs font-medium text-secondary sm:pl-6"
                  >
                    Name
                  </th>
                  <th
                    scope="col"
                    className="w-[20%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    Created
                  </th>
                  <th
                    scope="col"
                    className="w-[20%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    Last Used
                  </th>
                  <th
                    scope="col"
                    className="w-[25%] px-3 py-3 text-left text-xs font-medium text-secondary"
                  >
                    Key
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
                  data?.data?.map((apiKey, index) => (
                    <TableRow
                      key={apiKey.id}
                      keyId={apiKey.id}
                      keyName={apiKey.name}
                      keyStart={apiKey.start}
                      createdAt={apiKey.createdAt}
                      lastRequest={apiKey.lastRequest}
                      isLastRow={index === data.data.length - 1}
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
