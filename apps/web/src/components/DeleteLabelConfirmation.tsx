import { t } from "@lingui/core/macro";

import Button from "~/components/Button";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

export function DeleteLabelConfirmation({
  labelPublicId,
  refetch,
}: {
  labelPublicId: string;
  refetch: () => void;
}) {
  const { closeModal, closeModals } = useModal();
  const { showPopup } = usePopup();

  const deleteLabelMutation = api.label.delete.useMutation({
    onSuccess: () => {
      refetch();
      closeModals(2);
    },
    onError: () =>
      showPopup({
        header: t`Error deleting label`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      }),
  });

  const handleDeleteLabel = () => {
    deleteLabelMutation.mutate({
      labelPublicId,
    });
  };

  return (
    <div>
      <div className="px-5 pb-5 pt-5">
        <h2 className="text-md font-semibold text-primary">
          {t`Are you sure you want to delete this label?`}
        </h2>
        <p className="mt-1.5 text-sm text-secondary">
          {t`This action can't be undone.`}
        </p>
      </div>
      <div className="flex items-center justify-end gap-2 rounded-b-[var(--radius-lg)] border-t border-default bg-surface-muted px-5 py-3">
        <Button variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          variant="danger"
          isLoading={deleteLabelMutation.isPending}
          onClick={handleDeleteLabel}
        >
          {t`Delete`}
        </Button>
      </div>
    </div>
  );
}
