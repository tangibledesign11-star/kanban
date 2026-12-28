import { t } from "@lingui/core/macro";

import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { DeleteWebhookConfirmation } from "./components/DeleteWebhookConfirmation";
import { NewWebhookModal } from "./components/NewWebhookModal";
import WebhookList from "./components/WebhookList";

export default function WebhookSettings() {
  const { modalContentType, openModal, isOpen } = useModal();
  const { workspace } = useWorkspace();

  if (!workspace) {
    return null;
  }

  return (
    <>
      <PageHead title={t`Settings | Webhooks`} />

      <div className="mb-8 space-y-6">
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Webhooks`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Configure webhooks to receive notifications when cards are created, updated, moved, or deleted.`}
              </p>
            </div>
            <Button variant="primary" onClick={() => openModal("NEW_WEBHOOK")}>
              {t`Add webhook`}
            </Button>
          </div>

          <WebhookList workspacePublicId={workspace.publicId} />
        </section>
      </div>

      {/* Webhook-specific modals */}
      <Modal
        modalSize="md"
        isVisible={isOpen && modalContentType === "NEW_WEBHOOK"}
      >
        <NewWebhookModal workspacePublicId={workspace.publicId} />
      </Modal>
      <Modal
        modalSize="md"
        isVisible={isOpen && modalContentType === "EDIT_WEBHOOK"}
      >
        <NewWebhookModal workspacePublicId={workspace.publicId} isEdit />
      </Modal>
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "DELETE_WEBHOOK"}
      >
        <DeleteWebhookConfirmation workspacePublicId={workspace.publicId} />
      </Modal>

      {/* Global modals */}
      <Modal
        modalSize="md"
        isVisible={isOpen && modalContentType === "NEW_FEEDBACK"}
      >
        <FeedbackModal />
      </Modal>
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "NEW_WORKSPACE"}
      >
        <NewWorkspaceForm />
      </Modal>
    </>
  );
}
