import { t } from "@lingui/core/macro";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";

import Button from "~/components/Button";
import Input from "~/components/Input";
import { useModal } from "~/providers/modal";
import { fetchYouTubeMetadata, isYouTubeUrl } from "./utils";

interface EditYouTubeFormInput {
  url: string;
  title: string;
}

interface EditYouTubeModalState {
  url: string;
  title: string;
  onSave: (url: string, title: string) => void;
}

export function EditYouTubeModal() {
  const { closeModal, getModalState } = useModal();
  const [isValidating, setIsValidating] = useState(false);
  const [urlError, setUrlError] = useState<string | null>(null);

  // Get initial values and callback from modal state
  const modalState = getModalState("EDIT_YOUTUBE") as
    | EditYouTubeModalState
    | undefined;
  const initialUrl = modalState?.url ?? "";
  const initialTitle = modalState?.title ?? "";
  const onSave = modalState?.onSave;

  const { register, handleSubmit, watch, reset } =
    useForm<EditYouTubeFormInput>({
      defaultValues: {
        url: initialUrl,
        title: initialTitle,
      },
    });

  // Reset form when modal state changes (when modal opens with new values)
  useEffect(() => {
    if (modalState) {
      reset({
        url: modalState.url,
        title: modalState.title,
      });
    }
  }, [modalState, reset]);

  const currentUrl = watch("url");

  const onSubmit = async (values: EditYouTubeFormInput) => {
    // Validate URL
    if (!isYouTubeUrl(values.url)) {
      setUrlError(t`Please enter a valid YouTube URL`);
      return;
    }

    setUrlError(null);
    setIsValidating(true);

    try {
      // If title is empty and URL changed, fetch new title
      let finalTitle = values.title;
      if (!finalTitle.trim() && values.url !== initialUrl) {
        const metadata = await fetchYouTubeMetadata(values.url);
        finalTitle = metadata?.title ?? "YouTube Video";
      } else if (!finalTitle.trim()) {
        // Keep existing title if no new title provided and URL unchanged
        finalTitle = initialTitle || "YouTube Video";
      }

      if (onSave) {
        onSave(values.url, finalTitle);
      }
      closeModal();
    } catch (error) {
      console.error(error);
      setUrlError(t`Failed to fetch video information`);
    } finally {
      setIsValidating(false);
    }
  };

  // Auto-focus on title input (more useful for editing)
  useEffect(() => {
    const titleElement: HTMLElement | null =
      document.querySelector<HTMLElement>("#youtube-title");
    if (titleElement) titleElement.focus();
  }, []);

  // Validate URL on change
  useEffect(() => {
    if (currentUrl && !isYouTubeUrl(currentUrl)) {
      setUrlError(t`Please enter a valid YouTube URL`);
    } else {
      setUrlError(null);
    }
  }, [currentUrl]);

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="px-5 pb-5 pt-5">
        <div className="flex w-full items-center justify-between pb-4">
          <h2 className="text-md font-semibold text-primary">
            {t`Edit YouTube Video`}
          </h2>
          <button
            type="button"
            className="inline-flex h-control-sm w-control-sm items-center justify-center rounded-[var(--radius-sm)] text-secondary transition-colors hover:bg-surface-hover hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
            onClick={(e) => {
              e.preventDefault();
              closeModal();
            }}
            aria-label={t`Close`}
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label
              htmlFor="youtube-title"
              className="mb-1.5 block text-xs font-medium text-secondary"
            >
              {t`Title`}
            </label>
            <Input
              id="youtube-title"
              placeholder={t`Enter a custom title`}
              {...register("title")}
              onKeyDown={async (e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  await handleSubmit(onSubmit)();
                }
              }}
            />
          </div>

          <div>
            <label
              htmlFor="youtube-url"
              className="mb-1.5 block text-xs font-medium text-secondary"
            >
              {t`YouTube URL`}
            </label>
            <Input
              id="youtube-url"
              placeholder={t`https://www.youtube.com/watch?v=...`}
              errorMessage={urlError ?? undefined}
              {...register("url", { required: true })}
              onKeyDown={async (e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  await handleSubmit(onSubmit)();
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-2 rounded-b-[var(--radius-lg)] border-t border-default bg-surface-muted px-5 py-3">
        <Button type="button" variant="secondary" onClick={() => closeModal()}>
          {t`Cancel`}
        </Button>
        <Button
          type="submit"
          isLoading={isValidating}
          disabled={!watch("url") || !!urlError}
        >
          {t`Save`}
        </Button>
      </div>
    </form>
  );
}
