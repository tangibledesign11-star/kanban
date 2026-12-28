import Link from "next/link";
import { useRouter } from "next/router";
import { t } from "@lingui/core/macro";
import { keepPreviousData } from "@tanstack/react-query";
import { env } from "next-runtime-env";
import { useEffect, useState } from "react";
import { Link2, Lock } from "lucide-react";

import Badge from "~/components/Badge";
import Button from "~/components/Button";
import { EmptyState } from "~/components/EmptyState";
import Modal from "~/components/modal";
import { PageHead } from "~/components/PageHead";
import PatternedBackground from "~/components/PatternedBackground";
import Popup from "~/components/Popup";
import ThemeToggle from "~/components/ThemeToggle";
import { useDragToScroll } from "~/hooks/useDragToScroll";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";
import { formatToArray } from "~/utils/helpers";
import Card from "~/views/board/components/Card";
import Filters from "~/views/board/components/Filters";
import { CardModal } from "./CardModal";

const IS_CLOUD = env("NEXT_PUBLIC_KAN_ENV") === "cloud";
const HIDE_POWERED_BY =
  env("NEXT_PUBLIC_WHITE_LABEL_HIDE_POWERED_BY") === "true";

export default function PublicBoardView() {
  const router = useRouter();
  const { showPopup } = usePopup();
  const [isRouteLoaded, setIsRouteLoaded] = useState(false);
  const { openModal } = useModal();

  const { ref: scrollRef, onMouseDown } = useDragToScroll({
    enabled: true,
    direction: "horizontal",
  });

  const boardSlug = Array.isArray(router.query.boardSlug)
    ? router.query.boardSlug[0]
    : router.query.boardSlug;

  const workspaceSlug = Array.isArray(router.query.workspaceSlug)
    ? router.query.workspaceSlug[0]
    : router.query.workspaceSlug;

  const dueDateFilters = formatToArray(router.query.dueDate) as (
    | "overdue"
    | "today"
    | "tomorrow"
    | "next-week"
    | "next-month"
    | "no-due-date"
  )[];

  const { data, isLoading } = api.board.bySlug.useQuery(
    {
      boardSlug: boardSlug ?? "",
      workspaceSlug: workspaceSlug ?? "",
      members: formatToArray(router.query.members),
      labels: formatToArray(router.query.labels),
      lists: formatToArray(router.query.lists),
      ...(dueDateFilters.length > 0 && {
        dueDateFilters: dueDateFilters,
      }),
    },
    {
      enabled: router.isReady && !!boardSlug,
      placeholderData: keepPreviousData,
    },
  );

  const handleCopyBoardLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showPopup({
        header: t`Link copied`,
        icon: "success",
        message: t`Board URL copied to clipboard`,
      });
    } catch (error) {
      console.error(error);
      showPopup({
        header: t`Unable to copy link`,
        icon: "error",
        message: t`Please try again.`,
      });
    }
  };

  const CopyBoardLink = () => (
    <button
      type="button"
      onClick={handleCopyBoardLink}
      className="rounded-[var(--radius-md)] p-1.5 text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
      aria-label="Copy board URL"
    >
      <Link2 className="h-4 w-4" />
    </button>
  );

  const pathWithoutQuery = router.asPath.split("?")[0];
  const splitPath = pathWithoutQuery?.split("/") ?? [];
  const cardPublicId = splitPath.length > 3 ? splitPath[3] : null;

  useEffect(() => {
    if (!isRouteLoaded && router.isReady) {
      setIsRouteLoaded(true);

      if (cardPublicId) {
        openModal("CARD");
      }
    }
  }, [
    router.isReady,
    isRouteLoaded,
    setIsRouteLoaded,
    cardPublicId,
    openModal,
  ]);

  return (
    <>
      <PageHead
        title={`${data?.name ?? t`Board`} | ${data?.workspace.name ?? t`Workspace`}`}
      />
      <style jsx global>{`
        html {
          height: 100vh;
          overflow: hidden;
        }
      `}</style>

      <div className="relative flex h-screen flex-col bg-surface-canvas px-4 pt-4">
        <div className="relative h-full overflow-hidden rounded-[var(--radius-lg)] border border-default bg-surface pb-8">
          <PatternedBackground />
          <div className="relative z-10 flex w-full justify-between p-8">
            {isLoading || !router.isReady ? (
              <div className="flex space-x-2">
                <div className="h-[2.3rem] w-[150px] animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
              </div>
            ) : (
              <h1 className="text-xl font-semibold leading-[2.3rem] tracking-tight text-primary focus:ring-0 focus-visible:outline-none">
                {data?.name}
              </h1>
            )}
            {data && (
              <div className="z-10 flex items-center space-x-2">
                <Badge
                  tone="neutral"
                  size="lg"
                  iconLeft={<Lock className="h-3.5 w-3.5" />}
                  value={t`View only`}
                />
                <Filters
                  labels={data.labels ?? []}
                  members={[]}
                  lists={data.allLists ?? []}
                  isLoading={isLoading}
                />
              </div>
            )}
          </div>

          <div
            ref={scrollRef}
            onMouseDown={onMouseDown}
            className="scrollbar-w-none scrollbar-track-rounded-[4px] scrollbar-thumb-rounded-[4px] scrollbar-h-[8px] relative h-full flex-1 snap-x snap-mandatory scroll-pl-[10px] overflow-y-hidden overflow-x-scroll overscroll-contain scrollbar scrollbar-track-[var(--surface)] scrollbar-thumb-[var(--border-strong)] md:snap-none"
          >
            {isLoading || !router.isReady ? (
              <div className="ml-[2rem] flex">
                <div className="mr-5 h-[500px] w-[18rem] animate-pulse rounded-card bg-surface-muted" />
                <div className="mr-5 h-[275px] w-[18rem] animate-pulse rounded-card bg-surface-muted" />
                <div className="mr-5 h-[375px] w-[18rem] animate-pulse rounded-card bg-surface-muted" />
              </div>
            ) : !data && !isLoading && router.isReady && !!boardSlug ? (
              <div className="z-10 flex h-full w-full items-center justify-center pb-[150px]">
                <EmptyState
                  icon={<Lock className="h-6 w-6 text-subtle" />}
                  title={t`Board not found`}
                  description={t`This board is private or does not exist`}
                  primaryAction={
                    <Button href={`/${workspaceSlug}`}>
                      {t`View workspace`}
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="flex">
                <div className="min-w-[10px] md:min-w-[2rem]" />
                {data?.lists.map((list) => (
                  <div
                    key={list.publicId}
                    className="mr-5 h-fit min-w-[18rem] max-w-[18rem] snap-start rounded-card border border-default bg-surface-muted py-2 pl-2 pr-0.5 text-primary md:snap-align-none"
                  >
                    <div className="flex justify-between">
                      <span className="mb-3 block px-3 pt-1 text-sm font-semibold text-primary">
                        {list.name}
                      </span>
                    </div>
                    <div className="relative">
                      <div className="z-10 h-full max-h-[calc(100vh-265px)] min-h-[2rem] overflow-y-auto pb-6 [scrollbar-gutter:stable]">
                      {list.cards.map((card) => {
                        return (
                          <Link
                            key={card.publicId}
                            href={{
                              pathname: router.pathname,
                              query: {
                                ...router.query,
                                workspaceSlug: data.workspace.slug,
                                boardSlug: [data.slug, card.publicId],
                              },
                            }}
                            className="mb-2.5 flex !cursor-pointer flex-col"
                            shallow={true}
                            onClick={() => {
                              openModal("CARD");
                            }}
                          >
                            <Card
                              title={card.title}
                              labels={card.labels}
                              checklists={card.checklists ?? []}
                              members={[]}
                              description={card.description}
                              comments={card.comments ?? []}
                              attachments={card.attachments}
                              dueDate={card.dueDate ?? null}
                            />
                          </Link>
                        );
                      })}
                      </div>
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-10 rounded-b-[var(--radius-md)] bg-gradient-to-t from-[var(--surface-muted)] to-transparent"
                      />
                    </div>
                  </div>
                ))}
                <div className="min-w-[calc(100vw-18rem)] md:min-w-[0.75rem]" />
              </div>
            )}
          </div>
        </div>
        <div className="flex h-[54px] items-center justify-center">
          <div className="absolute left-[1rem] flex items-center gap-1">
            <ThemeToggle />
            <CopyBoardLink />
          </div>

          {IS_CLOUD && (
            <Link
              className="text-lg font-semibold tracking-tight text-primary hover:text-accent"
              href="/"
            >
              kan.bn
            </Link>
          )}

          {!IS_CLOUD && !HIDE_POWERED_BY && (
            <a
              href="https://kan.bn"
              target="_blank"
              rel="noreferrer noopener"
              className="absolute right-[1rem] inline-flex items-center gap-1 rounded-full border border-default bg-surface px-3 py-1 text-xs font-medium text-secondary shadow-flat transition-colors hover:border-strong hover:bg-surface-hover hover:text-primary"
            >
              <span>{`Powered by`}</span>
              <span className="font-semibold text-primary">kan.bn</span>
            </a>
          )}
        </div>
      </div>
      <Popup />
      <Modal modalSize={"md"} positionFromTop={"sm"}>
        <CardModal
          cardPublicId={cardPublicId}
          workspaceSlug={data?.workspace.slug}
          boardSlug={data?.slug}
        />
      </Modal>
    </>
  );
}
