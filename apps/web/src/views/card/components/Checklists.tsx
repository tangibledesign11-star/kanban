import type { DropResult } from "react-beautiful-dnd";
import { t } from "@lingui/core/macro";
import { DragDropContext, Draggable } from "react-beautiful-dnd";
import { Plus, X } from "lucide-react";

import CircularProgress from "~/components/CircularProgress";
import { StrictModeDroppable as Droppable } from "~/components/StrictModeDroppable";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";
import ChecklistItemRow from "./ChecklistItemRow";
import ChecklistNameInput from "./ChecklistNameInput";
import NewChecklistItemForm from "./NewChecklistItemForm";

interface ChecklistItem {
  publicId: string;
  title: string;
  completed: boolean;
}

interface Checklist {
  publicId: string;
  name: string;
  items: ChecklistItem[];
}

interface ChecklistsProps {
  checklists: Checklist[];
  cardPublicId: string;
  activeChecklistForm?: string | null;
  setActiveChecklistForm?: (id: string | null) => void;
  viewOnly?: boolean;
}

export default function Checklists({
  checklists,
  cardPublicId,
  activeChecklistForm,
  setActiveChecklistForm,
  viewOnly = false,
}: ChecklistsProps) {
  const { openModal } = useModal();
  const { showPopup } = usePopup();

  const utils = api.useUtils();

  const reorderItemMutation = api.checklist.updateItem.useMutation({
    onMutate: async (vars) => {
      await utils.card.byId.cancel({ cardPublicId });
      const previous = utils.card.byId.getData({ cardPublicId });

      utils.card.byId.setData({ cardPublicId }, (old) => {
        if (!old) return old;

        const updatedChecklists = old.checklists.map((cl) => {
          const itemIndex = cl.items.findIndex(
            (item) => item.publicId === vars.checklistItemPublicId,
          );

          if (itemIndex === -1 || vars.index === undefined) return cl;

          const newIndex = vars.index;
          const items = Array.from(cl.items);
          const [movedItem] = items.splice(itemIndex, 1);
          if (!movedItem) return cl;
          items.splice(newIndex, 0, movedItem);

          return { ...cl, items };
        });

        return { ...old, checklists: updatedChecklists } as typeof old;
      });

      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous)
        utils.card.byId.setData({ cardPublicId }, ctx.previous);
      showPopup({
        header: t`Unable to reorder checklist item`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
    onSettled: async () => {
      await utils.card.byId.invalidate({ cardPublicId });
    },
  });

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const { source, destination, draggableId } = result;

    if (source.droppableId !== destination.droppableId) return;

    if (source.index === destination.index) return;

    reorderItemMutation.mutate({
      checklistItemPublicId: draggableId,
      index: destination.index,
    });
  };

  if (checklists.length === 0) return null;

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div className="border-default pb-4">
        <div>
          {checklists.map((checklist) => {
            const completedItems = checklist.items.filter(
              (item) => item.completed,
            );
            const rawPercent =
              checklist.items.length > 0
                ? (completedItems.length / checklist.items.length) * 100
                : 0;
            const isComplete =
              checklist.items.length > 0 &&
              completedItems.length === checklist.items.length;

            return (
              <div
                key={checklist.publicId}
                className="mb-4 rounded-card border border-default bg-surface p-3"
              >
                <div className="mb-2 flex items-center gap-2 font-semibold text-primary">
                  <div className="min-w-0 flex-1">
                    <ChecklistNameInput
                      checklistPublicId={checklist.publicId}
                      initialName={checklist.name}
                      cardPublicId={cardPublicId}
                      viewOnly={viewOnly}
                    />
                  </div>
                  <div className="ml-2 flex flex-shrink-0 items-center gap-2">
                    <div className="flex items-center gap-1.5 rounded-full border border-default bg-surface-muted px-2 py-0.5">
                      <CircularProgress
                        progress={rawPercent > 0 ? rawPercent : 2}
                        size="sm"
                        className="flex-shrink-0"
                      />
                      <span className="font-mono text-xs tracking-mono text-secondary">
                        {completedItems.length}/{checklist.items.length}
                      </span>
                    </div>
                    {!viewOnly && (
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          aria-label={t`Delete checklist`}
                          className="rounded-[var(--radius-md)] p-1 text-secondary transition-colors hover:bg-surface-hover hover:text-status-danger focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
                          onClick={() =>
                            openModal("DELETE_CHECKLIST", checklist.publicId)
                          }
                        >
                          <X size={16} />
                        </button>
                        <button
                          type="button"
                          aria-label={t`Add checklist item`}
                          onClick={() =>
                            setActiveChecklistForm?.(checklist.publicId)
                          }
                          className="rounded-[var(--radius-md)] p-1 text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
                        >
                          <Plus size={16} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pottr DS Meter */}
                <div
                  className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-switch-track"
                  role="progressbar"
                  aria-valuenow={Math.round(rawPercent)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`h-full rounded-full transition-all duration-300 ease-in-out ${
                      isComplete ? "bg-status-success-dot" : "bg-accent"
                    }`}
                    style={{ width: `${rawPercent}%` }}
                  />
                </div>

                <Droppable
                  droppableId={checklist.publicId}
                  type="CHECKLIST_ITEM"
                  isDropDisabled={viewOnly}
                >
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="ml-1"
                    >
                      {checklist.items.map((item, index) => (
                        <Draggable
                          key={item.publicId}
                          draggableId={item.publicId}
                          index={index}
                          isDragDisabled={viewOnly}
                        >
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              style={{
                                ...provided.draggableProps.style,
                                opacity: snapshot.isDragging ? 0.8 : 1,
                              }}
                            >
                              <ChecklistItemRow
                                item={{
                                  publicId: item.publicId,
                                  title: item.title,
                                  completed: item.completed,
                                }}
                                cardPublicId={cardPublicId}
                                onCreateNewItem={() =>
                                  setActiveChecklistForm?.(checklist.publicId)
                                }
                                viewOnly={viewOnly}
                                dragHandleProps={provided.dragHandleProps}
                                isDragging={snapshot.isDragging}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
                {activeChecklistForm === checklist.publicId && !viewOnly && (
                  <div className="ml-1">
                    <NewChecklistItemForm
                      checklistPublicId={checklist.publicId}
                      cardPublicId={cardPublicId}
                      onCancel={() => setActiveChecklistForm?.(null)}
                      readOnly={viewOnly}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </DragDropContext>
  );
}
