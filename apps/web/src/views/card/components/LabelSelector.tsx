import { t } from "@lingui/core/macro";
import { Plus } from "lucide-react";

import Badge from "~/components/Badge";
import CheckboxDropdown from "~/components/CheckboxDropdown";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";
import { invalidateCard } from "~/utils/cardInvalidation";

interface LabelSelectorProps {
  cardPublicId: string;
  labels: {
    key: string;
    value: string;
    selected: boolean;
    leftIcon: React.ReactNode;
  }[];
  isLoading: boolean;
  disabled?: boolean;
}

export default function LabelSelector({
  cardPublicId,
  labels,
  isLoading,
  disabled = false,
}: LabelSelectorProps) {
  const utils = api.useUtils();
  const { openModal } = useModal();
  const { showPopup } = usePopup();

  const addOrRemoveLabel = api.card.addOrRemoveLabel.useMutation({
    onMutate: async (update) => {
      await utils.card.byId.cancel();

      const previousCard = utils.card.byId.getData({ cardPublicId });

      utils.card.byId.setData({ cardPublicId }, (oldCard) => {
        if (!oldCard) return oldCard;

        const hasLabel = oldCard.labels.some(
          (label) => label.publicId === update.labelPublicId,
        );

        const labelToAdd = oldCard.labels.find(
          (label) => label.publicId === update.labelPublicId,
        );

        const updatedLabels = hasLabel
          ? oldCard.labels.filter(
              (label) => label.publicId !== update.labelPublicId,
            )
          : [
              ...oldCard.labels,
              {
                publicId: update.labelPublicId,
                name: labelToAdd?.name ?? "",
                colourCode: labelToAdd?.colourCode ?? "",
              },
            ];

        return {
          ...oldCard,
          labels: updatedLabels,
        };
      });

      return { previousCard };
    },
    onError: (_error, _newList, context) => {
      utils.card.byId.setData({ cardPublicId }, context?.previousCard);
      showPopup({
        header: t`Unable to update labels`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
    onSettled: async () => {
      await invalidateCard(utils, cardPublicId);
      await utils.board.byId.invalidate();
    },
  });

  const selectedLabels = labels.filter((label) => label.selected);

  return (
    <>
      {isLoading ? (
        <div className="flex w-full">
          <div className="h-control-sm w-[175px] animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
        </div>
      ) : (
        <CheckboxDropdown
          items={labels}
          handleSelect={(_, label) => {
            addOrRemoveLabel.mutate({ cardPublicId, labelPublicId: label.key });
          }}
          handleEdit={disabled ? undefined : (labelPublicId) => openModal("EDIT_LABEL", labelPublicId)}
          handleCreate={disabled ? undefined : () => openModal("NEW_LABEL")}
          createNewItemLabel={t`Create new label`}
          disabled={disabled}
          asChild
        >
          {selectedLabels.length ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedLabels.map((label) => (
                <Badge
                  key={label.key}
                  size="sm"
                  value={label.value}
                  iconLeft={label.leftIcon}
                />
              ))}
              <button
                type="button"
                disabled={disabled}
                className={`inline-flex h-6 items-center gap-1 rounded-[var(--radius-md)] border border-transparent px-2 text-xs font-medium text-secondary transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring ${disabled ? "cursor-not-allowed opacity-60" : "hover:border-default hover:bg-surface-hover hover:text-primary"}`}
              >
                <Plus className="h-3 w-3" aria-hidden="true" />
                {t`Add label`}
              </button>
            </div>
          ) : (
            <div className={`flex h-control-sm w-full items-center rounded-[var(--radius-md)] border border-transparent px-2 text-left text-xs font-medium text-secondary transition-colors ${disabled ? "cursor-not-allowed opacity-60" : "hover:border-default hover:bg-surface-hover hover:text-primary"}`}>
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              {t`Add label`}
            </div>
          )}
        </CheckboxDropdown>
      )}
    </>
  );
}
