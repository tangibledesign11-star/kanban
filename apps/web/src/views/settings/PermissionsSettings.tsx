import { t } from "@lingui/core/macro";

import { Alert } from "~/components/Alert";
import Button from "~/components/Button";
import Modal from "~/components/modal";
import { PageHead } from "~/components/PageHead";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";
import { ClearCustomPermissionsConfirmation } from "./components/ClearCustomPermissionsConfirmation";
import { RolePermissions } from "./components/RolePermissions";

export default function PermissionsSettings() {
  const { workspace } = useWorkspace();
  const { openModal, isOpen, modalContentType } = useModal();
  const { showPopup } = usePopup();
  const utils = api.useUtils();

  const isAdmin = workspace.role === "admin";

  const resetAllOverrides = api.permission.resetWorkspaceMemberPermissions.useMutation(
    {
      onSuccess: async () => {
        showPopup({
          header: t`Overrides cleared`,
          message: t`All member permission overrides have been reset to their role defaults.`,
          icon: "success",
        });

        // Refresh any relevant workspace data
        if (workspace.publicId && workspace.publicId.length >= 12) {
          await utils.workspace.byId.invalidate({
            workspacePublicId: workspace.publicId,
          });
        }
      },
      onError: () => {
        showPopup({
          header: t`Unable to clear overrides`,
          message: t`Please try again later, or contact customer support.`,
          icon: "error",
        });
      },
    },
  );

  return (
    <>
      <PageHead title={t`Settings | Permissions`} />

      <div className="mb-8 space-y-6">
        <section className="rounded-card border border-default bg-surface p-5">
          <h2 className="text-sm font-semibold text-primary">
            {t`Workspace permissions`}
          </h2>
          <p className="mb-5 mt-1 text-sm text-secondary">
            {t`Configure which actions are allowed for each workspace role. These permissions apply to all members with that role.`}
          </p>

          {isAdmin ? (
            <RolePermissions />
          ) : (
            <Alert tone="info">
              {t`You need to be an admin to manage workspace permissions.`}
            </Alert>
          )}
        </section>

        {isAdmin && (
          <section className="rounded-card border border-default bg-surface p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-primary">
                  {t`Custom permissions`}
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  {t`Clear any custom member permissions so that all members only inherit permissions from their role defaults.`}
                </p>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  if (!workspace.publicId || resetAllOverrides.isPending) {
                    return;
                  }
                  openModal("CLEAR_CUSTOM_PERMISSIONS");
                }}
                disabled={resetAllOverrides.isPending}
              >
                {t`Clear custom permissions`}
              </Button>
            </div>
          </section>
        )}
      </div>

      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "CLEAR_CUSTOM_PERMISSIONS"}
      >
        <ClearCustomPermissionsConfirmation
          resetAllOverrides={resetAllOverrides}
        />
      </Modal>
    </>
  );
}


