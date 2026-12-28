import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { t } from "@lingui/core/macro";
import { Trans } from "@lingui/react/macro";
import { env } from "next-runtime-env";
import { useState } from "react";

import { authClient } from "@kan/auth/client";

import { Alert } from "~/components/Alert";
import { Auth } from "~/components/AuthForm";
import { PageHead } from "~/components/PageHead";
import PatternedBackground from "~/components/PatternedBackground";

export default function SignUpPage() {
  const router = useRouter();
  const isSignUpDisabled = env("NEXT_PUBLIC_DISABLE_SIGN_UP") === "true";
  const [isMagicLinkSent, setIsMagicLinkSent] = useState<boolean>(false);
  const [magicLinkRecipient, setMagicLinkRecipient] = useState<string>("");

  const redirect = useSearchParams().get("next");

  const { data } = authClient.useSession();

  if (data?.user.id) router.push(redirect ?? "/boards");

  const handleMagicLinkSent = (value: boolean, recipient: string) => {
    setIsMagicLinkSent(value);
    setMagicLinkRecipient(recipient);
  };

  const isInviteFlow = redirect?.startsWith("/invite/");

  if (isSignUpDisabled && !isInviteFlow) {
    return (
      <>
        <PageHead title={t`Sign up | kan.bn`} />
        <main className="h-screen bg-surface-canvas pt-20 sm:pt-0">
          <div className="justify-top flex h-full flex-col items-center px-4 sm:justify-center">
            <div className="z-10 flex w-full flex-col items-center">
              <Link href="/">
                <h1 className="mb-4 text-lg font-semibold tracking-tight text-primary">
                  kan.bn
                </h1>
              </Link>
              <p className="mb-8 text-2xl font-semibold tracking-tight text-primary">
                {t`Sign up disabled`}
              </p>
              <div className="w-full rounded-[var(--radius-lg)] border border-strong bg-surface p-6 shadow-raised sm:max-w-md">
                <Alert tone="warning" title={t`Registration closed`}>
                  {t`Sign up is currently disabled. Please try again later.`}
                </Alert>
              </div>
            </div>
            <PatternedBackground />
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <PageHead title={t`Sign up | kan.bn`} />
      <main className="h-screen bg-surface-canvas pt-20 sm:pt-0">
        <div className="justify-top flex h-full flex-col items-center px-4 sm:justify-center">
          <div className="z-10 flex w-full flex-col items-center">
            <Link href="/">
              <h1 className="mb-4 text-lg font-semibold tracking-tight text-primary">
                kan.bn
              </h1>
            </Link>
            <p className="mb-8 text-2xl font-semibold tracking-tight text-primary">
              {isMagicLinkSent ? t`Check your inbox` : t`Get started`}
            </p>
            {isMagicLinkSent ? (
              <div className="w-full rounded-[var(--radius-lg)] border border-strong bg-surface p-6 shadow-raised sm:max-w-md">
                <Alert tone="info" title={t`Magic link sent`}>
                  <Trans>
                    Click on the link we've sent to{" "}
                    <span className="font-medium text-primary">
                      {magicLinkRecipient}
                    </span>{" "}
                    to sign in.
                  </Trans>
                </Alert>
              </div>
            ) : (
              <div className="w-full rounded-[var(--radius-lg)] border border-strong bg-surface px-6 py-8 shadow-raised sm:max-w-md lg:px-8">
                <Auth setIsMagicLinkSent={handleMagicLinkSent} isSignUp />
              </div>
            )}
            <p className="mt-5 text-sm text-secondary">
              <Trans>
                Already have an account?{" "}
                <Link
                  className="font-medium text-accent hover:underline"
                  href={redirect ? `/login?next=${redirect}` : "/login"}
                >
                  Sign in
                </Link>
              </Trans>
            </p>
          </div>
          <PatternedBackground />
        </div>
      </main>
    </>
  );
}
