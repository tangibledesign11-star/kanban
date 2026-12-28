import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { t } from "@lingui/core/macro";
import { ChevronDown, Download, Plus } from "lucide-react";
import { useState } from "react";

import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { Tooltip } from "~/components/Tooltip";
import { usePermissions } from "~/hooks/usePermissions";
import { useKeyboardShortcut } from "~/providers/keyboard-shortcuts";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { BoardsList } from "./components/BoardsList";
import { ImportBoardsForm } from "./components/ImportBoardsForm";
import { NewBoardForm } from "./components/NewBoardForm";

const boardsTabs = [
  { key: "boards" as const, label: t`Active` },
  { key: "archived" as const, label: t`Archived` },
];

export default function BoardsPage({ isTemplate }: { isTemplate?: boolean }) {
  const { openModal, modalContentType, isOpen } = useModal();
  const { workspace } = useWorkspace();
  const [activeTab, setActiveTab] = useState<"boards" | "archived">("boards");
  const { canCreateBoard } = usePermissions();

  const { tooltipContent: createModalShortcutTooltipContent } =
    useKeyboardShortcut({
      type: "PRESS",
      stroke: { key: "C" },
      action: () => canCreateBoard && openModal("NEW_BOARD"),
      description: t`Create new ${isTemplate ? "template" : "board"}`,
      group: "ACTIONS",
    });

  return (
    <>
      <PageHead
        title={t`${isTemplate ? "Templates" : "Boards"} | ${workspace.name ?? t`Workspace`}`}
      />
      <div className="m-auto h-full max-w-[1100px] px-4 py-6 md:px-10 md:py-8">
        <div className="relative z-10 mb-6 flex w-full items-center justify-between gap-4">
          <h1 className="text-xl font-semibold tracking-tight text-primary">
            {t`${isTemplate ? "Templates" : "Boards"}`}
          </h1>
          <div className="flex gap-2">
            {!isTemplate && (
              <Tooltip
                content={
                  !canCreateBoard ? t`You don't have permission` : undefined
                }
              >
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    if (canCreateBoard) openModal("IMPORT_BOARDS");
                  }}
                  disabled={!canCreateBoard}
                  iconLeft={
                    <Download aria-hidden="true" className="h-4 w-4" />
                  }
                >
                  {t`Import`}
                </Button>
              </Tooltip>
            )}
            <Tooltip
              content={
                !canCreateBoard
                  ? t`You don't have permission`
                  : createModalShortcutTooltipContent
              }
            >
              <Button
                type="button"
                variant="primary"
                onClick={() => {
                  if (canCreateBoard) openModal("NEW_BOARD");
                }}
                disabled={!canCreateBoard}
                iconLeft={
                  <Plus aria-hidden="true" className="h-4 w-4" />
                }
              >
                {t`New`}
              </Button>
            </Tooltip>
          </div>
        </div>

        <>
          <Modal
            modalSize="md"
            isVisible={isOpen && modalContentType === "NEW_FEEDBACK"}
          >
            <FeedbackModal />
          </Modal>

          <Modal
            modalSize="sm"
            isVisible={isOpen && modalContentType === "NEW_BOARD"}
          >
            <NewBoardForm isTemplate={!!isTemplate} />
          </Modal>

          <Modal
            modalSize="sm"
            isVisible={isOpen && modalContentType === "IMPORT_BOARDS"}
          >
            <ImportBoardsForm />
          </Modal>

          <Modal
            modalSize="sm"
            isVisible={isOpen && modalContentType === "NEW_WORKSPACE"}
          >
            <NewWorkspaceForm />
          </Modal>
        </>

        {!isTemplate ? (
          <div className="flex h-full w-full flex-col">
            <div className="focus:outline-none">
              <div className="sm:hidden">
                <Listbox
                  value={activeTab}
                  onChange={(tab) => setActiveTab(tab)}
                >
                  <div className="relative mb-4">
                    <ListboxButton className="h-control-md w-full appearance-none rounded-[var(--radius-md)] border border-control bg-input-bg py-2 pl-3 pr-10 text-left text-sm font-medium text-primary shadow-[inset_0_1px_1px_0_rgba(0,0,0,0.04)] transition-colors hover:border-control-hover focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent-ring">
                      {boardsTabs.find((tab) => tab.key === activeTab)?.label ??
                        "Select a tab"}
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                      />
                    </ListboxButton>
                    <ListboxOptions className="absolute z-20 mt-1 w-full rounded-[var(--radius-md)] border border-strong bg-surface p-1 text-sm shadow-floating focus:outline-none">
                      {boardsTabs.map((tab) => (
                        <ListboxOption
                          key={tab.key}
                          value={tab.key}
                          className={({ selected, focus }) =>
                            `relative cursor-pointer select-none rounded-[var(--radius-sm)] px-2.5 py-2 text-primary transition-colors ${
                              focus ? "bg-surface-hover" : ""
                            } ${
                              selected
                                ? "bg-surface-selected font-medium text-accent"
                                : "font-normal"
                            }`
                          }
                        >
                          {tab.label}
                        </ListboxOption>
                      ))}
                    </ListboxOptions>
                  </div>
                </Listbox>
              </div>
              <div className="hidden sm:block">
                <div className="mb-6 border-b border-default">
                  <nav
                    aria-label="Tabs"
                    className="-mb-px flex space-x-6 focus:outline-none"
                  >
                    {boardsTabs.map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => setActiveTab(tab.key)}
                        className={`whitespace-nowrap border-b-2 px-1 pb-3 pt-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${
                          activeTab === tab.key
                            ? "border-accent text-primary"
                            : "border-transparent text-secondary hover:border-[var(--border-strong)] hover:text-primary"
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </nav>
                </div>
              </div>
            </div>
            <div className="flex h-full flex-row focus:outline-none">
              {activeTab === "boards" && (
                <BoardsList isTemplate={false} archived={false} />
              )}
              {activeTab === "archived" && (
                <BoardsList isTemplate={false} archived={true} />
              )}
            </div>
          </div>
        ) : (
          <div className="flex h-full flex-row">
            <BoardsList isTemplate={!!isTemplate} />
          </div>
        )}
      </div>
    </>
  );
}
