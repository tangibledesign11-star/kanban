import { useRouter } from "next/navigation";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { useState } from "react";

import { Alert } from "~/components/Alert";
import Button from "~/components/Button";
import { checkboxClasses } from "~/components/CheckboxDropdown";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";

export function DeleteWorkspaceConfirmation() {
  const { closeModal } = useModal();
  const { workspace, switchWorkspace, availableWorkspaces } = useWorkspace();
  const { showPopup } = usePopup();
  const router = useRouter();

  const [isAcknowledgmentChecked, setIsAcknowledgmentChecked] = useState(false);

  const utils = api.useUtils();

  const deleteWorkspaceMutation = api.workspace.delete.useMutation({
    onSuccess: async () => {
      closeModal();
      showPopup({
        header: t`Workspace deleted`,
        message: t`Your workspace has been deleted.`,
        icon: "success",
      });

      await utils.workspace.all.refetch();

      const filteredWorkspaces = availableWorkspaces.filter(
        (ws) => ws.publicId !== workspace.publicId,
      );
      if (filteredWorkspaces.length > 0 && filteredWorkspaces[0]) {
        switchWorkspace(filteredWorkspaces[0]);
      } else {
        router.push("/");
      }
    },
    onError: () => {
      closeModal();
      showPopup({
        header: t`Error deleting workspace`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
  });

  const handleDeleteWorkspace = () => {
    deleteWorkspaceMutation.mutate({
      workspacePublicId: workspace.publicId,
    });
  };

  return (
    <div className="p-5">
      <div className="flex w-full flex-col justify-between gap-4 pb-4">
        <h2 className="text-md font-semibold text-primary">
          <Trans>
            Are you sure you want to delete the workspace {workspace.name}?
          </Trans>
        </h2>
        <Alert tone="danger" title={t`This action is irreversible`}>
          {t`This will result in the permanent deletion of all data associated with this workspace.`}
        </Alert>
      </div>
      <div className="relative flex items-start gap-3">
        <div className="flex h-5 items-center">
          <input
            id="acknowledgment"
            name="acknowledgment"
            type="checkbox"
            aria-describedby="acknowledgment-description"
            className={checkboxClasses}
            checked={isAcknowledgmentChecked}
            onChange={() =>
              setIsAcknowledgmentChecked(!isAcknowledgmentChecked)
            }
          />
        </div>
        <label
          htmlFor="acknowledgment"
          id="acknowledgment-description"
          className="cursor-pointer text-sm leading-5 text-secondary"
        >
          {t`I acknowledge that all of the workspace data will be permanently deleted and want to proceed.`}
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2 sm:mt-6">
        <Button variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          variant="danger"
          onClick={handleDeleteWorkspace}
          disabled={!isAcknowledgmentChecked}
          isLoading={deleteWorkspaceMutation.isPending}
        >
          {t`Delete workspace`}
        </Button>
      </div>
    </div>
  );
}
