import { zodResolver } from "@hookform/resolvers/zod";
import { t } from "@lingui/core/macro";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Check, Copy, Info, X } from "lucide-react";
import { z } from "zod";

import { authClient } from "@kan/auth/client";

import Button from "~/components/Button";
import Input from "~/components/Input";
import { useClipboard } from "~/hooks/useClipboard";
import { useModal } from "~/providers/modal";

const newApiKeySchema = z.object({
  name: z
    .string()
    .min(1, { message: t`API key name is required` })
    .max(30, { message: t`API key name cannot exceed 30 characters` }),
});

export default function NewApiKeyModal() {
  const { closeModal } = useModal();
  const { copied, copy } = useClipboard({ timeout: 2000 });
  const [createdApiKey, setCreatedApiKey] = useState<{
    key: string;
    name: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof newApiKeySchema>>({
    resolver: zodResolver(newApiKeySchema),
    defaultValues: {
      name: "",
    },
  });

  const qc = useQueryClient();

  const createApiKeyMutation = useMutation({
    mutationFn: ({ name }: { name: string }) =>
      authClient.apiKey.create({ name, prefix: "kan_" }),
    onSuccess: ({ data: apiKey }) => {
      void qc.invalidateQueries({
        queryKey: ["apiKeys"],
      });
      if (apiKey && apiKey.key && apiKey.name) {
        setCreatedApiKey({
          key: apiKey.key,
          name: apiKey.name,
        });
      }
    },
    onError: () => {
      // Handle error if needed
    },
  });

  const onSubmit = (data: z.infer<typeof newApiKeySchema>) => {
    createApiKeyMutation.mutate({ name: data.name });
  };

  useEffect(() => {
    // Reset state and form when modal opens
    setCreatedApiKey(null);
    reset();
  }, [reset]);

  useEffect(() => {
    if (!createdApiKey) {
      const nameElement = document.querySelector<HTMLElement>("#name");
      if (nameElement) nameElement.focus();
    }
  }, [createdApiKey]);

  if (createdApiKey) {
    return (
      <div>
        <div className="px-5 pt-5">
          <div className="flex w-full items-center justify-between pb-4 text-primary">
            <h2 className="text-sm font-semibold">{t`API key created`}</h2>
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

          <div className="mb-4">
            <div className="relative">
              <Input
                value={createdApiKey.key}
                className="pr-10 font-mono text-xs text-primary"
                readOnly
              />
              <button
                type="button"
                aria-label={t`Copy API key`}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-secondary transition-colors hover:text-primary"
                onClick={() => copy(createdApiKey.key)}
              >
                {copied ? (
                  <Check className="h-4 w-4 text-status-success" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
            <div className="mt-2 flex items-start gap-1.5">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-subtle" />
              <p className="text-xs text-secondary">
                {t`This API key will only be shown once. Please save it in a secure location.`}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-8 flex items-center justify-end border-t border-default px-5 pb-5 pt-4">
          <Button onClick={() => closeModal()}>{t`Close`}</Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="px-5 pt-5">
        <div className="flex w-full items-center justify-between pb-4 text-primary">
          <h2 className="text-sm font-semibold">{t`New API key`}</h2>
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
          id="name"
          placeholder={t`API key name`}
          {...register("name", { required: true })}
          errorMessage={errors.name?.message}
          onKeyDown={async (e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              await handleSubmit(onSubmit)();
            }
          }}
        />
      </div>
      <div className="mt-8 flex items-center justify-end border-t border-default px-5 pb-5 pt-4">
        <Button type="submit" isLoading={createApiKeyMutation.isPending}>
          {t`Create API key`}
        </Button>
      </div>
    </form>
  );
}
