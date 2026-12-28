import YouTubeDropdown from "./YouTubeDropdown";

interface YouTubeCardProps {
  videoId: string;
  url: string;
  title: string;
  showEmbed?: boolean;
  onConvertToLink: () => void;
  onDelete: () => void;
  onUpdate: (url: string, title: string) => void;
}

const YouTubeCard = ({
  videoId,
  url,
  title,
  showEmbed = true,
  onConvertToLink,
  onDelete,
  onUpdate,
}: YouTubeCardProps) => {
  return (
    <div className="w-full max-w-md rounded-card border border-default bg-surface text-primary shadow-flat">
      <div className="flex items-center justify-between gap-6 px-4 py-3">
        <h3 className="truncate text-sm font-medium text-primary">{title}</h3>
        <YouTubeDropdown
          url={url}
          title={title}
          onConvertToLink={onConvertToLink}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      </div>

      {showEmbed && videoId && (
        <div className="px-4 pb-4">
          <iframe
            src={`https://www.youtube.com/embed/${videoId}?rel=0`}
            title={title}
            className="aspect-video w-full rounded-[var(--radius-md)]"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      )}
    </div>
  );
};

export default YouTubeCard;
