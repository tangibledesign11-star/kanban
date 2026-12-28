import { t } from "@lingui/core/macro";

import { useModal } from "~/providers/modal";
import { api } from "~/utils/api";
import LabelIcon from "~/components/LabelIcon";
import LabelSelector from "~/views/card/components/LabelSelector";

export function CardContextLabelsModal() {
  const { entityId: cardPublicId, closeModal } = useModal();

  const { data: card, isLoading } = api.card.byId.useQuery(
    { cardPublicId: cardPublicId ?? "" },
    { enabled: !!cardPublicId && cardPublicId.length >= 12 },
  );

  const boardLabels = card?.list?.board?.labels ?? [];
  const selectedLabels = card?.labels ?? [];

  const formattedLabels = boardLabels.map((label) => ({
    key: label.publicId,
    value: label.name,
    selected: selectedLabels.some((l) => l.publicId === label.publicId),
    leftIcon: <LabelIcon colourCode={label.colourCode} />,
  }));

  if (!cardPublicId) return null;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-lg font-semibold text-primary">
        {t`Labels`}
      </h2>
      {isLoading ? (
        <div className="h-10 w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
      ) : (
        <LabelSelector
          cardPublicId={cardPublicId}
          labels={formattedLabels}
          isLoading={isLoading}
        />
      )}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={closeModal}
          className="rounded-[var(--radius-md)] border border-control bg-surface px-3 py-1.5 text-sm font-medium text-primary transition-colors hover:bg-surface-hover focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
        >
          {t`Done`}
        </button>
      </div>
    </div>
  );
}
