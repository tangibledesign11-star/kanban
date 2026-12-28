import { t } from "@lingui/core/macro";
import { X } from "lucide-react";

import Button from "~/components/Button";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

interface DeleteWebhookConfirmationProps {
  workspacePublicId: string;
}

export function DeleteWebhookConfirmation({
  workspacePublicId,
}: DeleteWebhookConfirmationProps) {
  const {
    closeModal,
    entityId: webhookPublicId,
    entityLabel: webhookName,
  } = useModal();
  const { showPopup } = usePopup();
  const utils = api.useUtils();

  const deleteWebhookMutation = api.webhook.delete.useMutation({
    onSuccess: () => {
      void utils.webhook.list.invalidate({ workspacePublicId });
      showPopup({
        header: t`Webhook deleted`,
        message: t`Webhook deleted successfully`,
        icon: "success",
      });
      closeModal();
    },
    onError: (error) => {
      showPopup({
        header: t`Unable to delete webhook`,
        message: error.message || t`Failed to delete webhook`,
        icon: "error",
      });
    },
  });

  const handleDelete = () => {
    if (!webhookPublicId) return;
    deleteWebhookMutation.mutate({
      workspacePublicId,
      webhookPublicId: webhookPublicId,
    });
  };

  return (
    <div>
      <div className="px-5 pt-5">
        <div className="flex w-full items-center justify-between pb-4 text-primary">
          <h2 className="text-sm font-semibold">{t`Delete webhook`}</h2>
          <button
            type="button"
            aria-label={t`Close`}
            className="rounded-[var(--radius-md)] p-1 text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
            onClick={(e) => {
              e.preventDefault();
              closeModal();
            }}
          >
            <X size={18} />
          </button>
        </div>

        <p className="text-sm text-secondary">
          {t`Are you sure you want to delete the webhook "${webhookName}"? This action cannot be undone.`}
        </p>
      </div>

      <div className="mt-8 flex items-center justify-end gap-2 border-t border-default px-5 pb-5 pt-4">
        <Button variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          variant="danger"
          onClick={handleDelete}
          isLoading={deleteWebhookMutation.isPending}
        >
          {t`Delete`}
        </Button>
      </div>
    </div>
  );
}
