import Link from "next/link";
import { Listbox, Transition } from "@headlessui/react";
import { t } from "@lingui/core/macro";
import { Plural, Trans } from "@lingui/react/macro";
import { Fragment, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  ChevronsUpDown,
  ExternalLink,
  GitBranch,
  HelpCircle,
  Kanban,
  X,
} from "lucide-react";

import Button from "~/components/Button";
import { checkboxClasses } from "~/components/CheckboxDropdown";
import Toggle from "~/components/Toggle";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";

const integrationProviders: Record<
  string,
  { name: string; icon: JSX.Element }
> = {
  trello: {
    name: "Trello",
    icon: <Kanban className="h-4 w-4" aria-hidden="true" />,
  },
  github: {
    name: "GitHub",
    icon: <GitBranch className="h-4 w-4" aria-hidden="true" />,
  },
};

const SelectSource = ({
  handleNextStep,
}: {
  handleNextStep: (provider: string) => void;
}) => {
  const { data: integrations, refetch: refetchIntegrations } =
    api.integration.providers.useQuery();
  const { data: githubStatus, refetch: refetchGithubStatus } =
    api.integration.getGitHubStatus.useQuery();

  const { control, handleSubmit, watch } = useForm({
    defaultValues: {
      source: integrations?.[0]?.provider ?? "trello",
    },
  });

  const { data: trelloUrl } = api.integration.getAuthorizationUrl.useQuery(
    { provider: "trello" },
    {
      enabled: !integrations?.some(
        (integration) => integration.provider === "trello",
      ),
    },
  );

  const availableIntegrations = [
    ...(integrations ?? []),
    ...(githubStatus?.connected ? [{ provider: "github" }] : []),
  ];

  const hasIntegrations = availableIntegrations.length > 0;

  useEffect(() => {
    const handleFocus = () => {
      void refetchIntegrations();
      void refetchGithubStatus();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [refetchIntegrations, refetchGithubStatus]);

  const onSubmit = () => {
    const selected = watch("source");
    if (
      selected === "trello" &&
      !integrations?.some((i) => i.provider === "trello")
    ) {
      if (trelloUrl)
        window.open(trelloUrl.url, "trello_auth", "height=800,width=600");
    } else if (selected === "github" && !githubStatus?.connected) {
      window.open("/settings/integrations", "_blank");
    } else {
      handleNextStep(selected);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="px-5">
        <Controller
          name="source"
          control={control}
          render={({ field }) => (
            <Listbox {...field}>
              {({ open }) => (
                <>
                  <div className="relative">
                    <Listbox.Button className="block h-control-md w-full rounded-[var(--radius-md)] border border-control bg-input-bg px-3 py-1.5 text-sm text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-control-hover hover:bg-input-bg-hover focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent-ring">
                      <span className="flex items-center">
                        {integrationProviders[field.value]?.icon}
                        <span className="ml-2 block truncate text-sm">
                          {integrationProviders[field.value]?.name}
                        </span>
                      </span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                        <ChevronsUpDown
                          className="h-4 w-4 text-secondary"
                          aria-hidden="true"
                        />
                      </span>
                    </Listbox.Button>

                    <Transition
                      show={open}
                      as={Fragment}
                      leave="transition ease-in duration-100"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      <Listbox.Options className="absolute z-20 mt-1 max-h-60 w-full overflow-auto rounded-[var(--radius-md)] border border-strong bg-surface p-1 text-sm text-primary shadow-floating focus:outline-none">
                        {hasIntegrations ? (
                          availableIntegrations.map((integration, index) => (
                            <Listbox.Option
                              key={`source_${index}`}
                              className="relative cursor-pointer select-none"
                              value={integration.provider}
                            >
                              {({ active }) => (
                                <div
                                  className={`flex items-center rounded-[var(--radius-sm)] px-2.5 py-2 transition-colors ${
                                    active
                                      ? "bg-surface-hover"
                                      : "hover:bg-surface-hover"
                                  }`}
                                >
                                  {
                                    integrationProviders[integration.provider]
                                      ?.icon
                                  }
                                  <span className="ml-2 block truncate text-sm font-normal">
                                    {
                                      integrationProviders[integration.provider]
                                        ?.name
                                    }
                                  </span>
                                </div>
                              )}
                            </Listbox.Option>
                          ))
                        ) : (
                          <>
                            <Listbox.Option
                              key="trello_placeholder"
                              className="relative cursor-pointer select-none"
                              value="trello"
                            >
                              {({ active }) => (
                                <div
                                  className={`flex items-center rounded-[var(--radius-sm)] px-2.5 py-2 text-sm transition-colors ${
                                    active
                                      ? "bg-surface-hover"
                                      : "hover:bg-surface-hover"
                                  }`}
                                >
                                  {integrationProviders.trello?.icon}
                                  <span className="ml-2 block truncate text-sm">
                                    {integrationProviders.trello?.name}
                                  </span>
                                </div>
                              )}
                            </Listbox.Option>
                            <Listbox.Option
                              key="github_placeholder"
                              className="relative cursor-pointer select-none"
                              value="github"
                            >
                              {({ active }) => (
                                <div
                                  className={`flex items-center rounded-[var(--radius-sm)] px-2.5 py-2 text-sm transition-colors ${
                                    active
                                      ? "bg-surface-hover"
                                      : "hover:bg-surface-hover"
                                  }`}
                                >
                                  {integrationProviders.github?.icon}
                                  <span className="ml-2 block truncate text-sm">
                                    {integrationProviders.github?.name}
                                  </span>
                                </div>
                              )}
                            </Listbox.Option>
                          </>
                        )}
                      </Listbox.Options>
                    </Transition>
                  </div>
                </>
              )}
            </Listbox>
          )}
        />
      </div>

      <div className="mt-8 flex items-center justify-end gap-4 rounded-b-[var(--radius-lg)] border-t border-default bg-surface-muted px-5 py-3">
        <div>
          <Button
            type="submit"
            iconRight={
              !hasIntegrations ? <ExternalLink className="h-4 w-4" /> : undefined
            }
          >
            {hasIntegrations ? t`Select source` : t`Connect`}
          </Button>
        </div>
      </div>
    </form>
  );
};

const ImportGithub: React.FC = () => {
  const utils = api.useUtils();
  const { closeModal } = useModal();
  const { workspace } = useWorkspace();
  const { showPopup } = usePopup();
  const [isSelectAllEnabled, setIsSelectAllEnabled] = useState(false);

  const refetchBoards = () => utils.board.all.refetch();

  const { data: projects, isLoading: projectsLoading } =
    api.import.github.getProjects.useQuery();

  const {
    register: registerProjects,
    handleSubmit: handleSubmitProjects,
    setValue,
    watch,
  } = useForm({
    defaultValues: Object.fromEntries(
      projects?.map((project) => [project.id, true]) ?? [],
    ),
  });

  const importProjects = api.import.github.importProjects.useMutation({
    onSuccess: async () => {
      showPopup({
        header: t`Import complete`,
        message: t`Your projects have been imported.`,
        icon: "success",
      });
      try {
        await refetchBoards();
        closeModal();
      } catch (e) {
        console.error(e);
      }
    },
    onError: () => {
      showPopup({
        header: t`Import failed`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
  });

  const projectWatchers = projects?.map((project) => ({
    id: project.id,
    value: watch(project.id),
  }));

  const projectCount =
    projectWatchers?.filter((w) => w.value === true).length ?? 0;

  const onSubmitProjects = (values: Record<string, boolean>) => {
    const projectIds = Object.keys(values).filter(
      (key) => values[key] === true,
    );

    importProjects.mutate({
      projectIds,
      workspacePublicId: workspace.publicId,
    });
  };

  const renderContent = () => {
    if (projectsLoading) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1">
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
        </div>
      );
    }

    if (!projects?.length) {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <p className="text-sm text-secondary">
            {t`No projects found`}
          </p>
        </div>
      );
    }

    return projects.map((project) => (
      <div key={project.id}>
        <label
          className="flex cursor-pointer items-center rounded-[var(--radius-sm)] p-2 transition-colors hover:bg-surface-hover"
          htmlFor={project.id}
        >
          <input
            id={project.id}
            type="checkbox"
            className={checkboxClasses}
            {...registerProjects(project.id)}
          />
          <span className="ml-2.5 text-sm text-primary">
            {project.name}
          </span>
        </label>
      </div>
    ));
  };

  return (
    <form onSubmit={handleSubmitProjects(onSubmitProjects)}>
      <div className="h-[105px] overflow-auto px-5">{renderContent()}</div>

      <div className="mt-8 flex items-center justify-end space-x-4 rounded-b-[var(--radius-lg)] border-t border-default bg-surface-muted px-5 py-3">
        <Toggle
          label={t`Select all`}
          isChecked={!!isSelectAllEnabled}
          onChange={() => {
            const newState = !isSelectAllEnabled;
            setIsSelectAllEnabled(newState);

            for (const project of projects ?? []) {
              setValue(project.id, newState);
            }
          }}
        />
        <div className="space-x-2">
          <Button
            type="submit"
            isLoading={importProjects.isPending}
            disabled={
              importProjects.isPending ||
              projectsLoading ||
              !projects?.length ||
              !projects.some(
                (project) =>
                  projectWatchers?.find((w) => w.id === project.id)?.value ===
                  true,
              )
            }
          >
            <Trans>
              <Plural
                value={projectCount}
                one={`Import project (1)`}
                other={`Import projects (${projectCount})`}
              />
            </Trans>
          </Button>
        </div>
      </div>
    </form>
  );
};

const ImportTrello: React.FC = () => {
  const utils = api.useUtils();
  const { closeModal } = useModal();
  const { workspace } = useWorkspace();
  const { showPopup } = usePopup();
  const [isSelectAllEnabled, setIsSelectAllEnabled] = useState(false);

  const refetchBoards = () => utils.board.all.refetch();

  const { data: boards, isLoading: boardsLoading } =
    api.import.trello.getBoards.useQuery();

  const {
    register: registerBoards,
    handleSubmit: handleSubmitBoards,
    setValue,
    watch,
  } = useForm({
    defaultValues: Object.fromEntries(
      boards?.map((board) => [board.id, true]) ?? [],
    ),
  });

  const importBoards = api.import.trello.importBoards.useMutation({
    onSuccess: async () => {
      showPopup({
        header: t`Import complete`,
        message: t`Your boards have been imported.`,
        icon: "success",
      });
      try {
        await refetchBoards();
        closeModal();
      } catch (e) {
        console.error(e);
      }
    },
    onError: () => {
      showPopup({
        header: t`Import failed`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
  });

  const boardWatchers = boards?.map((board) => ({
    id: board.id,
    value: watch(board.id),
  }));

  const boardCount = boardWatchers?.filter((w) => w.value === true).length ?? 0;

  const onSubmitBoards = (values: Record<string, boolean>) => {
    const boardIds = Object.keys(values).filter((key) => values[key] === true);

    importBoards.mutate({
      boardIds,
      workspacePublicId: workspace.publicId,
    });
  };

  const renderContent = () => {
    if (boardsLoading) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1">
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
          <div className="h-[30px] w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
        </div>
      );
    }

    if (!boards?.length) {
      return (
        <div className="flex h-full w-full items-center justify-center">
          <p className="text-sm text-secondary">
            {t`No boards found`}
          </p>
        </div>
      );
    }

    return boards.map((board) => (
      <div key={board.id}>
        <label
          className="flex cursor-pointer items-center rounded-[var(--radius-sm)] p-2 transition-colors hover:bg-surface-hover"
          htmlFor={board.id}
        >
          <input
            id={board.id}
            type="checkbox"
            className={checkboxClasses}
            {...registerBoards(board.id)}
          />
          <span className="ml-2.5 text-sm text-primary">
            {board.name}
          </span>
        </label>
      </div>
    ));
  };

  return (
    <form onSubmit={handleSubmitBoards(onSubmitBoards)}>
      <div className="h-[105px] overflow-auto px-5">{renderContent()}</div>

      <div className="mt-8 flex items-center justify-end space-x-4 rounded-b-[var(--radius-lg)] border-t border-default bg-surface-muted px-5 py-3">
        <Toggle
          label={t`Select all`}
          isChecked={!!isSelectAllEnabled}
          onChange={() => {
            const newState = !isSelectAllEnabled;
            setIsSelectAllEnabled(newState);

            for (const board of boards ?? []) {
              setValue(board.id, newState);
            }
          }}
        />
        <div className="space-x-2">
          <Button
            type="submit"
            isLoading={importBoards.isPending}
            disabled={
              importBoards.isPending ||
              boardsLoading ||
              !boards?.length ||
              !boards.some(
                (board) =>
                  boardWatchers?.find((w) => w.id === board.id)?.value === true,
              )
            }
          >
            <Trans>
              <Plural
                value={boardCount}
                one={`Import board (1)`}
                other={`Import boards (${boardCount})`}
              />
            </Trans>
          </Button>
        </div>
      </div>
    </form>
  );
};

export function ImportBoardsForm() {
  const { closeModal } = useModal();
  const [step, setStep] = useState(1);
  const [provider, setProvider] = useState<string | null>(null);

  return (
    <div>
      <div className="flex w-full items-center justify-between px-5 pb-4 pt-5">
        <div className="flex items-center">
          <h2 className="text-md font-semibold text-primary">
            {t`New import`}
          </h2>
          <Link
            href="https://docs.kan.bn/imports/trello"
            target="_blank"
            className="ml-2 text-secondary transition-colors hover:text-primary"
          >
            <HelpCircle className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-control-sm w-control-sm items-center justify-center rounded-[var(--radius-sm)] text-secondary transition-colors hover:bg-surface-hover hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
          onClick={() => closeModal()}
          aria-label={t`Close`}
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {step === 1 && (
        <SelectSource
          handleNextStep={(p) => {
            setProvider(p);
            setStep(step + 1);
          }}
        />
      )}
      {step === 2 && provider === "trello" && <ImportTrello />}
      {step === 2 && provider === "github" && <ImportGithub />}
    </div>
  );
}
