import { t } from "@lingui/core/macro";

import { useModal } from "~/providers/modal";
import { api } from "~/utils/api";
import { formatMemberDisplayName, getAvatarUrl } from "~/utils/helpers";
import Avatar from "~/components/Avatar";
import MemberSelector from "~/views/card/components/MemberSelector";

export function CardContextMembersModal() {
  const { entityId: cardPublicId, closeModal } = useModal();

  const { data: card, isLoading } = api.card.byId.useQuery(
    { cardPublicId: cardPublicId ?? "" },
    { enabled: !!cardPublicId && cardPublicId.length >= 12 },
  );

  const board = card?.list?.board;
  const workspaceMembers = board?.workspace?.members ?? [];
  const selectedMembers = card?.members ?? [];

  const formattedMembers = workspaceMembers.map((member) => {
    const isSelected = selectedMembers.some(
      (m) => m.publicId === member.publicId,
    );
    return {
      key: member.publicId,
      value: formatMemberDisplayName(
        member.user?.name ?? null,
        member.user?.email ?? member.email,
      ),
      imageUrl: member.user?.image ? getAvatarUrl(member.user.image) : undefined,
      selected: isSelected,
      leftIcon: (
        <Avatar
          size="xs"
          name={member.user?.name ?? ""}
          imageUrl={
            member.user?.image ? getAvatarUrl(member.user.image) : undefined
          }
          email={member.user?.email ?? member.email}
        />
      ),
    };
  });

  if (!cardPublicId) return null;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-lg font-semibold text-primary">
        {t`Manage members`}
      </h2>
      {isLoading ? (
        <div className="h-10 w-full animate-pulse rounded-[var(--radius-md)] bg-surface-hover" />
      ) : (
        <MemberSelector
          cardPublicId={cardPublicId}
          members={formattedMembers}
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
