import { t } from "@lingui/core/macro";
import { env } from "next-runtime-env";

import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import { FontSizeSelector } from "~/components/FontSizeSelector";
import { LanguageSelector } from "~/components/LanguageSelector";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { useModal } from "~/providers/modal";
import { api } from "~/utils/api";
import Avatar from "./components/Avatar";
import { ChangePasswordFormConfirmation } from "./components/ChangePasswordConfirmation";
import { DeleteAccountConfirmation } from "./components/DeleteAccountConfirmation";
import UpdateDisplayNameForm from "./components/UpdateDisplayNameForm";

export default function AccountSettings() {
  const { modalContentType, openModal, isOpen } = useModal();
  const isCredentialsEnabled =
    env("NEXT_PUBLIC_ALLOW_CREDENTIALS")?.toLowerCase() === "true";
  const { data } = api.user.getUser.useQuery();

  return (
    <>
      <PageHead title={t`Settings | Account`} />

      <div className="mb-8 space-y-6">
        <section className="space-y-6 rounded-card border border-default bg-surface p-5">
          <div>
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Profile picture`}
            </h2>
            <Avatar userId={data?.id} userImage={data?.image} />
          </div>

          <div className="border-t border-default pt-5">
            <h2 className="mb-3 text-sm font-semibold text-primary">
              {t`Display name`}
            </h2>
            <UpdateDisplayNameForm displayName={data?.name ?? ""} />
          </div>

          <div className="border-t border-default pt-5">
            <h2 className="mb-2 text-sm font-semibold text-primary">
              {t`Email`}
            </h2>
            <p className="text-sm text-secondary">{data?.email}</p>
          </div>
        </section>

        <section className="space-y-5 rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Language`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Change your language preferences.`}
              </p>
            </div>
            <LanguageSelector />
          </div>

          <div className="flex flex-col gap-3 border-t border-default pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Font size`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Change the application font size.`}
              </p>
            </div>
            <FontSizeSelector />
          </div>
        </section>

        {isCredentialsEnabled && (
          <section className="rounded-card border border-default bg-surface p-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-sm font-semibold text-primary">
                  {data?.hasPassword ? t`Change Password` : t`Set Password`}
                </h2>
                <p className="mt-1 text-sm text-secondary">
                  {data?.hasPassword
                    ? t`You are about to change your password.`
                    : t`Set a password to enable password-based login.`}
                </p>
              </div>
              <Button
                variant="secondary"
                onClick={() => openModal("CHANGE_PASSWORD")}
              >
                {data?.hasPassword ? t`Change Password` : t`Set Password`}
              </Button>
            </div>
          </section>
        )}

        <section className="rounded-card border border-[var(--border-danger)] bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Delete account`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`Once you delete your account, there is no going back. This action cannot be undone.`}
              </p>
            </div>
            <Button
              variant="danger"
              onClick={() => openModal("DELETE_ACCOUNT")}
            >
              {t`Delete account`}
            </Button>
          </div>
        </section>
      </div>

      {/* Account-specific modals */}
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "DELETE_ACCOUNT"}
      >
        <DeleteAccountConfirmation />
      </Modal>
      <Modal
        modalSize="sm"
        isVisible={isOpen && modalContentType === "CHANGE_PASSWORD"}
      >
        <ChangePasswordFormConfirmation hasPassword={data?.hasPassword ?? false} />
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
