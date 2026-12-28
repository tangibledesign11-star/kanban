import { t } from "@lingui/core/macro";

import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { usePermissions } from "~/hooks/usePermissions";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";
import { DeleteWorkspaceConfirmation } from "./components/DeleteWorkspaceConfirmation";
import UpdateWeekStartDayForm from "./components/UpdateWeekStartDayForm";
import UpdateWorkspaceDescriptionForm from "./components/UpdateWorkspaceDescriptionForm";
import UpdateWorkspaceEmailVisibilityForm from "./components/UpdateWorkspaceEmailVisibilityForm";
import UpdateWorkspaceNameForm from "./components/UpdateWorkspaceNameForm";
import UpdateWorkspaceUrlForm from "./components/UpdateWorkspaceUrlForm";

export default function WorkspaceSettings() {
  const { modalContentType, openModal, isOpen } = useModal();
  const { workspace } = useWorkspace();
  const { canEditWorkspace } = usePermissions();
  const { data: workspaceData } = api.workspace.byId.useQuery(
    { workspacePublicId: workspace.publicId },
    { enabled: !!workspace.publicId && workspace.publicId.length >= 12 },
  );

  return (
    <>
      <PageHead title={t`Settings | Workspace`} />

      <div className="mb-8 space-y-6">
        <section className="space-y-6 rounded-card border border-default bg-surface p-5">
          <div>
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Workspace name`}
            </h2>
            <UpdateWorkspaceNameForm
              workspacePublicId={workspace.publicId}
              workspaceName={workspace.name}
              disabled={!canEditWorkspace}
            />
          </div>

          <div className="border-t border-default pt-5">
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Workspace URL`}
            </h2>
            <UpdateWorkspaceUrlForm
              workspacePublicId={workspace.publicId}
              workspaceUrl={workspace.slug ?? ""}
              workspacePlan={workspace.plan ?? "free"}
              disabled={!canEditWorkspace}
            />
          </div>

          <div className="border-t border-default pt-5">
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Workspace description`}
            </h2>
            <UpdateWorkspaceDescriptionForm
              workspacePublicId={workspace.publicId}
              workspaceDescription={workspace.description ?? ""}
              disabled={!canEditWorkspace}
            />
          </div>
        </section>

        <section className="space-y-5 rounded-card border border-default bg-surface p-5">
          <div>
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Week start day`}
            </h2>
            <UpdateWeekStartDayForm
              workspacePublicId={workspace.publicId}
              weekStartDay={workspaceData?.weekStartDay ?? 1}
              disabled={!canEditWorkspace}
            />
          </div>

          <div className="border-t border-default pt-5">
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Email visibility`}
            </h2>
            <UpdateWorkspaceEmailVisibilityForm
              workspacePublicId={workspace.publicId}
              showEmailsToMembers={Boolean(
                workspaceData?.showEmailsToMembers ?? false,
              )}
              disabled={!canEditWorkspace}
            />
          </div>
        </section>

        <section className="rounded-card border border-[var(--border-danger)] bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Delete workspace`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Once you delete your workspace, there is no going back. This action cannot be undone.`}
              </p>
            </div>
            <Button
              variant="danger"
              onClick={() => openModal("DELETE_WORKSPACE")}
              disabled={workspace.role !== "admin"}
            >
              {t`Delete workspace`}
            </Button>
          </div>
        </section>
      </div>

      {/* Workspace-specific modals */}
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "DELETE_WORKSPACE"}
      >
        <DeleteWorkspaceConfirmation />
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
