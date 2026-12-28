import { t } from "@lingui/core/macro";

import Button from "~/components/Button";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";
import { invalidateCard } from "~/utils/cardInvalidation";

interface DeleteCommentConfirmationProps {
  cardPublicId: string;
  commentPublicId: string;
}

export function DeleteCommentConfirmation({
  cardPublicId,
  commentPublicId,
}: DeleteCommentConfirmationProps) {
  const { closeModal } = useModal();
  const utils = api.useUtils();
  const { showPopup } = usePopup();

  const queryParams = {
    cardPublicId,
  };

  const deleteCommentMutation = api.card.deleteComment.useMutation({
    onMutate: async (args) => {
      closeModal();
      await utils.card.byId.cancel();
      const currentState = utils.card.byId.getData(queryParams);

      utils.card.byId.setData(queryParams, (oldCard) => {
        if (!oldCard) return oldCard;
        const updatedActivities = oldCard.activities.filter(
          (activity) => activity.comment?.publicId !== args.commentPublicId,
        );
        return { ...oldCard, activities: updatedActivities };
      });

      return { previousState: currentState };
    },
    onError: (_error, _newList, context) => {
      utils.card.byId.setData(queryParams, context?.previousState);
      showPopup({
        header: t`Unable to delete comment`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
    onSettled: async () => {
      await invalidateCard(utils, cardPublicId);
    },
  });

  const handleDeleteComment = () => {
    deleteCommentMutation.mutate({
      cardPublicId,
      commentPublicId,
    });
  };

  return (
    <div className="p-5">
      <div className="flex w-full flex-col justify-between pb-4">
        <h2 className="text-md pb-2 font-semibold text-primary">
          {t`Are you sure you want to delete this comment?`}
        </h2>
        <p className="text-sm text-secondary">
          {t`This action can't be undone.`}
        </p>
      </div>
      <div className="mt-5 flex justify-end gap-2 sm:mt-6">
        <Button variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          variant="danger"
          onClick={handleDeleteComment}
          isLoading={deleteCommentMutation.isPending}
        >
          {t`Delete`}
        </Button>
      </div>
    </div>
  );
}
