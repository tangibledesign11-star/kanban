import { format, isBefore, isSameYear, startOfDay } from "date-fns";
import { AlignLeft, Clock, MessageSquare, Paperclip } from "lucide-react";
import { twMerge } from "tailwind-merge";

import Avatar from "~/components/Avatar";
import Badge from "~/components/Badge";
import CircularProgress from "~/components/CircularProgress";
import LabelIcon from "~/components/LabelIcon";
import { useLocalisation } from "~/hooks/useLocalisation";
import { getAvatarUrl } from "~/utils/helpers";

const Card = ({
  title,
  ticketNumber,
  labels,
  members,
  checklists,
  description,
  comments,
  attachments,
  dueDate,
}: {
  title: string;
  ticketNumber?: string | null;
  labels: { name: string; colourCode: string | null }[];
  members: {
    publicId: string;
    email: string;
    user: { name: string | null; email: string; image: string | null } | null;
  }[];
  checklists: {
    publicId: string;
    name: string;
    items: {
      publicId: string;
      title: string;
      completed: boolean;
      index: number;
    }[];
  }[];
  description: string | null;
  comments: { publicId: string }[];
  attachments?: { publicId: string }[];
  dueDate?: Date | null;
}) => {
  const { dateLocale } = useLocalisation();
  const showYear = dueDate ? !isSameYear(dueDate, new Date()) : false;
  const isOverdue = dueDate ? isBefore(dueDate, startOfDay(new Date())) : false;
  const completedItems = checklists.reduce((acc, checklist) => {
    return acc + checklist.items.filter((item) => item.completed).length;
  }, 0);

  const totalItems = checklists.reduce((acc, checklist) => {
    return acc + checklist.items.length;
  }, 0);

  const progress =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const hasDescription =
    description && description.replace(/<[^>]*>/g, "").trim().length > 0;
  const hasAttachments = attachments && attachments.length > 0;
  const hasDueDate = !!dueDate;

  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-default bg-surface px-3.5 py-3 text-sm text-primary shadow-flat transition-colors hover:border-strong hover:bg-surface-muted">
      {ticketNumber && (
        <span className="mb-1.5 font-mono text-xs tracking-mono text-subtle">
          {ticketNumber}
        </span>
      )}
      <span className="break-words text-sm leading-snug text-primary">
        {title}
      </span>
      {labels.length ||
      members.length ||
      checklists.length > 0 ||
      hasDescription ||
      comments.length > 0 ||
      hasDueDate ||
      hasAttachments ? (
        <div className="mt-3 flex flex-col justify-end">
          {labels.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {labels.map((label) => (
                <Badge
                  key={label.name}
                  value={label.name}
                  size="sm"
                  iconLeft={<LabelIcon colourCode={label.colourCode} />}
                />
              ))}
            </div>
          )}
          <div className="mt-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              {hasDescription && (
                <div className="flex items-center gap-1 text-subtle">
                  <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              )}
              {hasDueDate && dueDate && (
                <div
                  className={twMerge(
                    "flex items-center gap-1.5",
                    isOverdue ? "text-status-danger" : "text-secondary",
                  )}
                >
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="text-xs leading-none">
                    {format(dueDate, showYear ? "do MMM yyyy" : "do MMM", {
                      locale: dateLocale,
                    })}
                  </span>
                </div>
              )}
              {comments.length > 0 && (
                <div className="flex items-center gap-1 text-subtle">
                  <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              )}
              {hasAttachments && (
                <div className="flex items-center gap-1 text-subtle">
                  <Paperclip className="h-3.5 w-3.5" aria-hidden="true" />
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-2">
              {checklists.length > 0 && (
                <div className="flex items-center gap-1.5 rounded-full border border-default bg-surface-muted px-2.5 py-1">
                  <CircularProgress
                    progress={progress || 2}
                    size="sm"
                    className="flex-shrink-0"
                  />
                  <span className="font-mono text-xs leading-none text-secondary">
                    {completedItems}/{totalItems}
                  </span>
                </div>
              )}
              {members.length > 0 && (
                <div className="isolate flex justify-end -space-x-1 overflow-hidden">
                  {members.map(({ publicId, user, email }) => {
                    const avatarUrl = user?.image
                      ? getAvatarUrl(user.image)
                      : undefined;

                    return (
                      <Avatar
                        key={publicId}
                        name={user?.name ?? ""}
                        email={user?.email ?? email}
                        imageUrl={avatarUrl}
                        size="sm"
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default Card;
