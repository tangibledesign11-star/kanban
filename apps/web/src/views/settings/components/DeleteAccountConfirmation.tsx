import { useRouter } from "next/navigation";
import { t } from "@lingui/core/macro";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { authClient } from "@kan/auth/client";

import { Alert } from "~/components/Alert";
import Button from "~/components/Button";
import { checkboxClasses } from "~/components/CheckboxDropdown";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

export function DeleteAccountConfirmation() {
  const { closeModal } = useModal();
  const { showPopup } = usePopup();
  const router = useRouter();

  const utils = api.useUtils();

  const [isAcknowledgmentChecked, setIsAcknowledgmentChecked] = useState(false);

  const deleteAccountMutation = useMutation({
    mutationFn: () => authClient.deleteUser(),
    onSuccess: async () => {
      closeModal();
      showPopup({
        header: t`Account deleted`,
        message: t`Your account has been deleted.`,
        icon: "success",
      });

      utils.invalidate();

      router.push("/");
    },
    onError: () => {
      closeModal();
      showPopup({
        header: t`Error deleting account`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
  });

  const handleDeleteAccount = () => {
    deleteAccountMutation.mutate();
  };

  return (
    <div className="p-5">
      <div className="flex w-full flex-col justify-between gap-4 pb-4">
        <h2 className="text-md font-semibold text-primary">
          {t`Are you sure you want to delete your account?`}
        </h2>
        <Alert tone="danger" title={t`This action is irreversible`}>
          {t`This will result in the permanent deletion of all data associated with your account.`}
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
          {t`I acknowledge that all of my account data will be permanently deleted and want to proceed.`}
        </label>
      </div>
      <div className="mt-5 flex justify-end gap-2 sm:mt-6">
        <Button variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          variant="danger"
          onClick={handleDeleteAccount}
          disabled={!isAcknowledgmentChecked}
          isLoading={deleteAccountMutation.isPending}
        >
          {t`Delete account`}
        </Button>
      </div>
    </div>
  );
}
