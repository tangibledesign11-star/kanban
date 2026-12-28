import { t } from "@lingui/core/macro";
import { BadgeCheck, Zap } from "lucide-react";

import Badge from "~/components/Badge";
import Button from "~/components/Button";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";

export function UpgradeToProConfirmation({
  workspacePublicId,
}: {
  userId: string;
  workspacePublicId: string;
}) {
  const { closeModal, entityId } = useModal();
  const { showPopup } = usePopup();

  const handleUpgrade = async () => {
    try {
      const response = await fetch("/api/stripe/create_checkout_session", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...(entityId && { slug: entityId }),
          workspacePublicId: workspacePublicId,
          plan: "pro",
          billing: "monthly",
          cancelUrl: "/settings",
          successUrl: "/settings",
        }),
      });

      const { url } = (await response.json()) as { url: string };

      if (url) {
        window.location.href = url;
      }
    } catch (error) {
      console.error("Error creating checkout session:", error);

      showPopup({
        header: t`Error upgrading subscription`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    }
  };

  return (
    <div className="p-5">
      <div className="flex w-full flex-col justify-between pb-4">
        <div className="pb-3">
          <h2 className="text-md font-semibold text-primary">
            {t`Upgrade to Pro`}
          </h2>
        </div>
        <p className="mb-4 text-sm text-secondary">
          {t`Supercharge your workspace for just $29/month. Here's what you'll get:`}
        </p>

        <div className="rounded-card border border-default bg-surface-muted p-4 text-xs text-secondary">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <BadgeCheck className="h-4 w-4 flex-shrink-0 text-accent" />
              <div className="flex items-center space-x-2">
                <span className="text-sm text-primary">
                  {t`Unlimited members`}
                </span>
                <Badge size="sm" tone="success" value={t`Launch offer`} />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <BadgeCheck className="h-4 w-4 flex-shrink-0 text-accent" />
              <span className="text-sm text-primary">
                {t`Custom workspace URL`}
              </span>
            </div>
            <div className="flex items-center space-x-3">
              <BadgeCheck className="h-4 w-4 flex-shrink-0 text-accent" />
              <div className="flex items-center space-x-2">
                <span className="text-sm text-primary">
                  {t`Board analytics`}
                </span>
                <Badge size="sm" tone="neutral" plain value={t`Coming soon`} />
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <BadgeCheck className="h-4 w-4 flex-shrink-0 text-accent" />
              <span className="text-sm text-primary">
                {t`Priority email support`}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-5 flex justify-end space-x-2 sm:mt-6">
        <Button
          onClick={() => {
            closeModal();
          }}
          variant="secondary"
        >
          {t`Cancel`}
        </Button>
        <Button
          onClick={handleUpgrade}
          iconRight={<Zap className="h-4 w-4" />}
        >{t`Start 14 day free trial`}</Button>
      </div>
    </div>
  );
}
