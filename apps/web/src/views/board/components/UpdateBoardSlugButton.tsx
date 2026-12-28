import { Fragment } from "react";
import { t } from "@lingui/core/macro";
import { env } from "next-runtime-env";
import { Link2 } from "lucide-react";

import { Tooltip } from "~/components/Tooltip";
import { usePopup } from "~/providers/popup";

const displayBaseUrl =
  env("NEXT_PUBLIC_KAN_ENV") === "cloud"
    ? "kan.bn"
    : env("NEXT_PUBLIC_BASE_URL");

const linkBaseUrl = env("NEXT_PUBLIC_BASE_URL");

const pathSeparator = (
  <div className="mx-1.5 h-3.5 w-px rotate-[20deg] bg-[var(--border-strong)]" />
);

const UpdateBoardSlugButton = ({
  handleOnClick,
  workspaceSlug,
  boardSlug,
  boardPublicId,
  visibility,
  isLoading,
  canEdit,
}: {
  handleOnClick: () => void;
  workspaceSlug: string;
  boardSlug: string;
  boardPublicId: string;
  visibility: "public" | "private";
  isLoading: boolean;
  canEdit: boolean;
}) => {
  const { showPopup } = usePopup();

  if (isLoading) {
    return (
      <div className="hidden h-control-md w-[225px] animate-pulse rounded-full bg-surface-hover xl:flex" />
    );
  }

  if (!workspaceSlug || !boardSlug || !boardPublicId) return <></>;

  const isPublic = visibility === "public";
  const boardUrl = isPublic
    ? `${linkBaseUrl}/${workspaceSlug}/${boardSlug}`
    : `${linkBaseUrl}/boards/${boardPublicId}`;

  const pathSegments = isPublic
    ? [displayBaseUrl, workspaceSlug, boardSlug]
    : [displayBaseUrl, "boards", boardPublicId];

  return (
    <Tooltip
      content={!canEdit ? t`You don't have permission` : undefined}
    >
      <div
        role="button"
        tabIndex={canEdit && !isLoading ? 0 : -1}
        onClick={canEdit && !isLoading ? handleOnClick : undefined}
        onKeyDown={(e) => {
          if (canEdit && !isLoading && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            handleOnClick();
          }
        }}
        aria-disabled={!canEdit || isLoading}
        className="hidden h-control-md cursor-pointer items-center gap-2 rounded-full border border-control bg-surface pl-3.5 pr-1 font-mono text-xs text-secondary shadow-flat transition-colors hover:border-control-hover hover:bg-surface-muted hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring aria-disabled:cursor-not-allowed aria-disabled:opacity-[0.45] xl:flex"
      >
        <div className="flex items-center">
          {pathSegments.map((segment, i) => (
            <Fragment key={i}>
              {i > 0 && pathSeparator}
              <span>{segment}</span>
            </Fragment>
          ))}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigator.clipboard.writeText(boardUrl).then(
              () =>
                showPopup({
                  header: t`Link copied`,
                  icon: "success",
                  message: t`Board URL copied to clipboard`,
                }),
            ).catch(() => undefined);
          }}
          className="flex h-7 w-7 items-center justify-center rounded-full text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
          aria-label={t`Copy board link`}
        >
          <Link2 className="h-[13px] w-[13px]" aria-hidden="true" />
        </button>
      </div>
    </Tooltip>
  );
};

export default UpdateBoardSlugButton;
