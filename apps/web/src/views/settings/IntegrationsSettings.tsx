import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "@lingui/core/macro";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { ExternalLink } from "lucide-react";
import { z } from "zod";

import Badge from "~/components/Badge";
import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Input from "~/components/Input";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

const githubTokenSchema = z.object({
  token: z.string().min(1, { message: t`Token is required` }),
});

type GitHubTokenFormValues = z.infer<typeof githubTokenSchema>;

export default function IntegrationsSettings() {
  const { modalContentType, isOpen } = useModal();
  const { showPopup } = usePopup();

  const {
    register,
    handleSubmit,
    formState: { isDirty, errors },
    reset,
  } = useForm<GitHubTokenFormValues>({
    resolver: zodResolver(githubTokenSchema),
    defaultValues: {
      token: "",
    },
  });

  const {
    data: integrations,
    refetch: refetchIntegrations,
    isLoading: integrationsLoading,
  } = api.integration.providers.useQuery();

  const { data: trelloUrl, refetch: refetchTrelloUrl } =
    api.integration.getAuthorizationUrl.useQuery(
      { provider: "trello" },
      {
        enabled:
          !integrationsLoading &&
          !integrations?.some(
            (integration) => integration.provider === "trello",
          ),
        refetchOnWindowFocus: true,
      },
    );

  const { data: githubStatus, refetch: refetchGithubStatus } =
    api.integration.getGitHubStatus.useQuery();

  useEffect(() => {
    const handleFocus = () => {
      void refetchIntegrations();
      void refetchGithubStatus();
    };
    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [refetchIntegrations, refetchGithubStatus]);

  const { mutateAsync: disconnectTrello } =
    api.integration.disconnect.useMutation({
      onSuccess: () => {
        void refetchIntegrations();
        void refetchTrelloUrl();
        showPopup({
          header: t`Trello disconnected`,
          message: t`Your Trello account has been disconnected.`,
          icon: "success",
        });
      },
      onError: () => {
        showPopup({
          header: t`Error disconnecting Trello`,
          message: t`An error occurred while disconnecting your Trello account.`,
          icon: "error",
        });
      },
    });

  const { mutateAsync: saveGithubToken, isPending: isSavingGithubToken } =
    api.integration.saveGitHubToken.useMutation({
      onSuccess: () => {
        void refetchGithubStatus();
        reset();
        showPopup({
          header: t`GitHub connected`,
          message: t`Your GitHub account has been connected.`,
          icon: "success",
        });
      },
      onError: () => {
        showPopup({
          header: t`Error connecting GitHub`,
          message: t`An error occurred while connecting your GitHub account.`,
          icon: "error",
        });
      },
    });

  const onSubmitGithubToken = (data: GitHubTokenFormValues) => {
    void saveGithubToken({ token: data.token });
  };

  const { mutateAsync: disconnectGithub } =
    api.integration.disconnectGitHub.useMutation({
      onSuccess: () => {
        void refetchGithubStatus();
        showPopup({
          header: t`GitHub disconnected`,
          message: t`Your GitHub account has been disconnected.`,
          icon: "success",
        });
      },
      onError: () => {
        showPopup({
          header: t`Error disconnecting GitHub`,
          message: t`An error occurred while disconnecting your GitHub account.`,
          icon: "error",
        });
      },
    });

  return (
    <>
      <PageHead title={t`Settings | Integrations`} />

      <div className="mb-8 space-y-6">
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-primary">
                  {t`Trello`}
                </h2>
                <Badge
                  size="sm"
                  tone={
                    integrations?.some((i) => i.provider === "trello")
                      ? "success"
                      : "neutral"
                  }
                  value={
                    integrations?.some((i) => i.provider === "trello")
                      ? t`Connected`
                      : t`Not connected`
                  }
                />
              </div>
              <p className="mt-1 text-sm text-secondary">
                {integrations?.some((i) => i.provider === "trello")
                  ? t`Your Trello account is connected.`
                  : t`Connect your Trello account to import boards.`}
              </p>
            </div>
            {!integrations?.some(
              (integration) => integration.provider === "trello",
            ) && trelloUrl ? (
              <Button
                variant="primary"
                iconRight={<ExternalLink className="h-4 w-4" />}
                onClick={() =>
                  window.open(
                    trelloUrl.url,
                    "trello_auth",
                    "height=800,width=600",
                  )
                }
              >
                {t`Connect Trello`}
              </Button>
            ) : (
              integrations?.some(
                (integration) => integration.provider === "trello",
              ) && (
                <Button
                  variant="secondary"
                  onClick={() => disconnectTrello({ provider: "trello" })}
                >
                  {t`Disconnect Trello`}
                </Button>
              )
            )}
          </div>
        </section>

        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold text-primary">
                  {t`GitHub`}
                </h2>
                <Badge
                  size="sm"
                  tone={githubStatus?.connected ? "success" : "neutral"}
                  value={
                    githubStatus?.connected ? t`Connected` : t`Not connected`
                  }
                />
              </div>
              <p className="mt-1 text-sm text-secondary">
                {githubStatus?.connected
                  ? t`Your GitHub account is connected.`
                  : t`Connect your GitHub account to import projects.`}
              </p>
            </div>
            {githubStatus?.connected && (
              <Button variant="secondary" onClick={() => disconnectGithub()}>
                {t`Disconnect GitHub`}
              </Button>
            )}
          </div>
          {!githubStatus?.connected && (
            <form
              onSubmit={handleSubmit(onSubmitGithubToken)}
              className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start"
            >
              <div className="w-full max-w-[325px]">
                <Input
                  type="password"
                  placeholder="Personal Access Token"
                  {...register("token")}
                  errorMessage={errors.token?.message}
                />
              </div>
              <Button
                variant="secondary"
                type="submit"
                disabled={!isDirty || isSavingGithubToken}
                isLoading={isSavingGithubToken}
              >
                {t`Connect GitHub`}
              </Button>
            </form>
          )}
        </section>
      </div>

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
