import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { t } from "@lingui/core/macro";
import { PageHead } from "~/components/PageHead";
import PatternedBackground from "~/components/PatternedBackground";
import { api } from "~/utils/api";

export default function PublicBoardsView() {
  const router = useRouter();

  const workspaceSlug = Array.isArray(router.query.workspaceSlug)
    ? router.query.workspaceSlug[0]
    : router.query.workspaceSlug;

  const { data, isLoading, error } = api.workspace.bySlug.useQuery(
    {
      workspaceSlug: workspaceSlug ?? "",
    },
    { enabled: !!workspaceSlug },
  );

  // Redirect to 404 if workspace doesn't exist
  useEffect(() => {
    if (router.isReady && workspaceSlug && !isLoading) {
      if (error?.data?.code === "NOT_FOUND" || (!data && !isLoading)) {
        router.replace("/404");
      }
    }
  }, [router, workspaceSlug, isLoading, error, data]);

  const BoardsList = ({
    isLoading,
    boards,
    workspaceSlug,
  }: {
    isLoading: boolean;
    boards: { publicId: string; name: string; slug: string }[];
    workspaceSlug: string;
  }) => {
    if (isLoading)
      return (
        <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-4">
          <div className="flex h-full w-full animate-pulse rounded-card bg-surface-hover" />
          <div className="flex h-full w-full animate-pulse rounded-card bg-surface-hover" />
          <div className="flex h-full w-full animate-pulse rounded-card bg-surface-hover" />
          <div className="flex h-full w-full animate-pulse rounded-card bg-surface-hover" />
        </div>
      );

    if (boards.length === 0) return <></>;

    return (
      <div className="grid h-full w-full grid-cols-2 grid-rows-2 gap-4">
        {boards.map((board) => (
          <Link
            key={board.publicId}
            href={`/${workspaceSlug}/${board.slug}`}
            className="h-full"
          >
            <div className="relative flex h-full w-full items-center justify-center rounded-card border border-dashed border-strong bg-surface shadow-flat transition-colors hover:border-accent hover:bg-surface-hover">
              <PatternedBackground />
              <p className="text-md relative z-10 px-4 font-semibold text-primary">
                {board.name}
              </p>
            </div>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <>
      <PageHead title={`${data?.name ?? t`Workspace`} | kan.bn`} />
      <style jsx global>{`
        html {
          height: 100vh;
          overflow: hidden;
        }
      `}</style>
      <div className="flex h-screen flex-col items-center justify-center bg-surface-canvas px-4">
        <h1 className="mb-2 text-2xl font-semibold text-primary">
          {data?.name}
        </h1>
        <p className="mb-6 text-sm text-secondary">{data?.description}</p>
        <div className="mb-4 h-[400px] w-full max-w-[600px] rounded-[var(--radius-lg)] border border-strong bg-surface-muted p-4 shadow-raised">
          {data?.boards && workspaceSlug && (
            <BoardsList
              isLoading={isLoading}
              boards={data.boards}
              workspaceSlug={workspaceSlug}
            />
          )}
        </div>
        <Link
          className="text-lg font-semibold tracking-tight text-primary hover:text-accent"
          href="/"
        >
          kan.bn
        </Link>
      </div>
    </>
  );
}
