import { useRouter } from "next/navigation";
import { t } from "@lingui/core/macro";
import { env } from "next-runtime-env";
import { ExternalLink } from "lucide-react";

import Badge from "~/components/Badge";
import Button from "~/components/Button";
import FeedbackModal from "~/components/FeedbackModal";
import Modal from "~/components/modal";
import { NewWorkspaceForm } from "~/components/NewWorkspaceForm";
import { PageHead } from "~/components/PageHead";
import { useModal } from "~/providers/modal";
import { useWorkspace } from "~/providers/workspace";
import { api } from "~/utils/api";

export default function BillingSettings() {
  const { modalContentType, isOpen } = useModal();
  const router = useRouter();
  const isCloud = env("NEXT_PUBLIC_KAN_ENV") === "cloud";
  const { workspace } = useWorkspace();

  const { data: workspaceData } = api.workspace.byId.useQuery(
    { workspacePublicId: workspace.publicId },
    { enabled: !!workspace.publicId && workspace.publicId.length >= 12 },
  );

  const subscription = workspaceData?.subscriptions.find((s) =>
    ["active", "trialing", "past_due"].includes(s.status),
  );

  const planLabel = (() => {
    if (!subscription) return t`Free (1 member)`;
    if (subscription.unlimitedSeats) {
      const name =
        subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1);
      return `${name} (${t`unlimited members`})`;
    }
    if (subscription.seats != null) {
      const name =
        subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1);
      return `${name} (${subscription.seats} ${subscription.seats === 1 ? t`member` : t`members`})`;
    }
    return (
      subscription.plan.charAt(0).toUpperCase() + subscription.plan.slice(1)
    );
  })();

  const handleOpenBillingPortal = async () => {
    try {
      const response = await fetch("/api/stripe/create_billing_session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const { url } = (await response.json()) as { url: string };
      if (url) window.location.href = url;
    } catch (error) {
      console.error("Error creating billing session:", error);
    }
  };

  return (
    <>
      <PageHead title={t`Settings | Billing`} />

      <div className="mb-8 space-y-6">
        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Plan`}
              </h2>
              <div className="mt-2">
                <Badge
                  tone={subscription ? "success" : "neutral"}
                  size="md"
                  value={planLabel}
                />
              </div>
            </div>
            {!subscription && isCloud && (
              <Button
                onClick={() =>
                  router.push(
                    `/upgrade/select-plan?plan=pro&workspacePublicId=${workspace.publicId}&returnUrl=${encodeURIComponent("/settings/billing")}`,
                  )
                }
              >
                {t`Choose plan`}
              </Button>
            )}
          </div>
        </section>

        <section className="rounded-card border border-default bg-surface p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-primary">
                {t`Billing`}
              </h2>
              <p className="mt-1 text-sm text-secondary">
                {t`View and manage your billing and subscription.`}
              </p>
            </div>
            <Button
              variant="primary"
              iconRight={<ExternalLink className="h-4 w-4" />}
              onClick={handleOpenBillingPortal}
            >
              {t`Billing portal`}
            </Button>
          </div>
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
