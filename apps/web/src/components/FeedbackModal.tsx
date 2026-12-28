import Link from "next/link";
import { t } from "@lingui/core/macro";
import { useForm } from "react-hook-form";
import { X } from "lucide-react";

import Button from "~/components/Button";
import Input from "~/components/Input";
import { useModal } from "~/providers/modal";
import { usePopup } from "~/providers/popup";
import { api } from "~/utils/api";

interface NewFeedbackFormInput {
  feedback: string;
}

export default function FeedbackModal() {
  const { closeModal } = useModal();
  const { showPopup } = usePopup();

  const { handleSubmit, setValue, watch, reset } =
    useForm<NewFeedbackFormInput>({
      defaultValues: {
        feedback: "",
      },
    });

  const createFeedback = api.feedback.create.useMutation({
    onSuccess: async () => {
      reset();
      closeModal();
      showPopup({
        header: t`Feedback sent`,
        message: t`Thank you for your feedback!`,
        icon: "success",
      });
    },
    onError: async () => {
      showPopup({
        header: t`Unable to send feedback`,
        message: t`Please try again later, or contact customer support.`,
        icon: "error",
      });
    },
  });

  const onSubmit = (values: NewFeedbackFormInput) => {
    createFeedback.mutate({
      feedback: values.feedback,
      url: window.location.href,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="px-5 pt-5">
        <div className="flex w-full items-center justify-between pb-4">
          <h2 className="text-sm font-semibold text-primary">
            {t`Feedback`}
          </h2>
          <button
            type="button"
            aria-label={t`Close`}
            className="rounded-[var(--radius-md)] p-1 text-secondary transition-colors hover:bg-surface-hover hover:text-primary focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
            onClick={(e) => {
              e.preventDefault();
              closeModal();
            }}
          >
            <X size={18} />
          </button>
        </div>

        <Input
          id="feedback"
          placeholder={t`Ideas to improve this page...`}
          onChange={(e) => setValue("feedback", e.target.value)}
          contentEditable
          value={watch("feedback")}
          className="min-h-[120px]"
          onKeyDown={async (e) => {
            e.stopPropagation();
            if (e.key === "Enter" && e.shiftKey) {
              e.preventDefault();
              await handleSubmit(onSubmit)();
            }
            if (e.key === "Escape") {
              closeModal();
            }
          }}
        />
      </div>
      <div className="mt-6 flex items-center justify-between border-t border-default px-5 pb-5 pt-4">
        <div className="text-xs text-secondary">
          <p>
            {t`Need help?`}{" "}
            <Link
              href="mailto:support@kan.bn"
              className="text-accent underline hover:text-accent-hover"
            >
              {t`Contact us`}
            </Link>
            {t`, or see our`}{" "}
            <Link
              href="https://docs.kan.bn"
              target="_blank"
              rel="noreferrer"
              className="text-accent underline hover:text-accent-hover"
            >
              {t`docs`}
            </Link>
            .
          </p>
        </div>
        <div>
          <Button type="submit" isLoading={createFeedback.isPending}>
            {t`Send feedback`}
          </Button>
        </div>
      </div>
    </form>
  );
}
