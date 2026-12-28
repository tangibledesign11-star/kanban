import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { authClient } from "@kan/auth/client";

import { Alert } from "~/components/Alert";
import Button from "~/components/Button";
import { checkboxClasses } from "~/components/CheckboxDropdown";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";

export function RevokeApiKeyConfirmation() {
  const { closeModal, entityId, entityLabel } = useModal();
  const { showPopup } = usePopup();
  const qc = useQueryClient();

  const [isAcknowledgmentChecked, setIsAcknowledgmentChecked] = useState(false);

  const deleteApiKeyMutation = useMutation({
    mutationFn: () => authClient.apiKey.delete({ keyId: entityId }),
    onSuccess: async () => {
      closeModal();
      showPopup({
        header: "API key revoked",
        message: `Your API key: ${entityLabel} has been revoked.`,
        icon: "success",
      });
      qc.invalidateQueries({
        queryKey: ["apiKeys"],
      });
    },
    onError: () => {
      closeModal();
      showPopup({
        header: "Error revoking API key",
        message: "Please try again later, or contact customer support.",
        icon: "error",
      });
    },
  });

  const handleRevokeApiKey = () => {
    deleteApiKeyMutation.mutate();
  };

  return (
    <div className="p-5">
      <div className="flex w-full flex-col justify-between gap-4 pb-4">
        <h2 className="text-md font-semibold text-primary">
          {`Are you sure you want to revoke this API key: ${entityLabel}?`}
        </h2>
        <Alert tone="danger" title="This action is irreversible">
          This will result in the permanent revocation of this API key.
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
          I acknowledge that this API key will be permanently revoked and want
          to proceed.
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2 sm:mt-6">
        <Button variant="secondary" onClick={() => closeModal()}>
          Cancel
        </Button>
        <Button
          variant="danger"
          onClick={handleRevokeApiKey}
          disabled={!isAcknowledgmentChecked}
          isLoading={deleteApiKeyMutation.isPending}
        >
          Revoke API key
        </Button>
      </div>
    </div>
  );
}
