import Link from "next/link";
import { t } from "@lingui/core/macro";
import { Layers, Star } from "lucide-react";
import { motion } from "framer-motion";
import Button from "~/components/Button";
import EmptyState from "~/components/EmptyState";
import PatternedBackground from "~/components/PatternedBackground";
import { Tooltip } from "~/components/Tooltip";
import { usePermissions } from "~/hooks/usePermissions";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";

export function BoardsList({ isTemplate, archived = false }: { isTemplate?: boolean; archived?: boolean }) {
  const { workspace } = useWorkspace();
  const { openModal } = useModal();
  const { canCreateBoard } = usePermissions();

  const utils = api.useUtils();
  const updateBoard = api.board.update.useMutation({
    onSuccess: () => {
      void utils.board.all.invalidate();
    },
  });

  const { data, isLoading } = api.board.all.useQuery(
    {
      workspacePublicId: workspace.publicId,
      type: isTemplate ? "template" : "regular",
      archived: archived,
    },
    { enabled: workspace.publicId ? true : false },
  );

  const handleToggleFavorite = (
    e: React.MouseEvent,
    boardPublicId: string,
    currentFavorite: boolean | undefined
  ) => {
    e.preventDefault();
    e.stopPropagation();
    updateBoard.mutate({
      boardPublicId,
      favorite: !currentFavorite,
    });
  };


  if (isLoading)
    return (
      <div className="3xl:grid-cols-4 grid h-fit w-full grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3">
        <div className="flex h-[150px] w-full animate-pulse rounded-card border border-default bg-surface-hover" />
        <div className="flex h-[150px] w-full animate-pulse rounded-card border border-default bg-surface-hover" />
        <div className="flex h-[150px] w-full animate-pulse rounded-card border border-default bg-surface-hover" />
      </div>
    );

  if (data?.length === 0)
    return (
      <div className="z-10 flex h-full w-full items-center justify-center pb-24">
        <EmptyState
          icon={<Layers className="h-5 w-5" />}
          title={
            archived
              ? t`No archived boards`
              : t`No ${isTemplate ? "templates" : "boards"}`
          }
          description={
            archived
              ? t`Boards you archive will appear here.`
              : t`Get started by creating a new ${isTemplate ? "template" : "board"}`
          }
          primaryAction={
            <Tooltip
              content={
                !canCreateBoard ? t`You don't have permission` : undefined
              }
            >
              <Button
                onClick={() => {
                  if (canCreateBoard) openModal("NEW_BOARD");
                }}
                disabled={!canCreateBoard}
              >
                {t`Create new ${isTemplate ? "template" : "board"}`}
              </Button>
            </Tooltip>
          }
        />
      </div>
    );

  return (
    <motion.div
      className="3xl:grid-cols-4 grid h-fit w-full grid-cols-1 gap-4 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-3"
      layout
    >
      {data?.map((board) => (
        <motion.div
          key={board.publicId}
          layout
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            layout: {
              type: "spring",
              stiffness: 300,
              damping: 30,
              mass: 1
            },
            opacity: { duration: 0.2 },
            scale: { duration: 0.2 }
          }}
        >
          <Link
            href={`${isTemplate ? "templates" : "boards"}/${board.publicId}`}
            className="block rounded-card focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
          >
            <div className="group relative flex h-[150px] w-full items-center justify-center overflow-hidden rounded-card border border-strong bg-surface shadow-flat transition-all hover:bg-surface-hover hover:shadow-raised active:bg-surface-pressed">
              <PatternedBackground />
              <button
                type="button"
                onClick={(e) => handleToggleFavorite(e, board.publicId, board.favorite)}
                className={`absolute right-3 top-3 z-10 inline-flex h-control-sm w-control-sm items-center justify-center rounded-[var(--radius-sm)] transition-all hover:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${
                  board.favorite
                    ? "text-accent"
                    : "text-secondary md:opacity-0 md:group-hover:opacity-100"
                }`}
                aria-label={board.favorite ? "Remove from favorites" : "Add to favorites"}
              >
                {board.favorite ? (
                  <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                ) : (
                  <Star className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
              <p className="relative z-10 px-4 text-center text-base font-medium text-primary">
                {board.name}
              </p>
            </div>
          </Link>
        </motion.div>
      ))}
    </motion.div>
  );
}
