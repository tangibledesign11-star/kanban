import { Transition } from "@headlessui/react";
import { useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";
import { twMerge } from "tailwind-merge";

import { usePopup } from "~/providers/popup";

type PopupTone = "neutral" | "info" | "success" | "warning" | "danger";

const resolveTone = (icon: string): PopupTone => {
  if (icon === "success") return "success";
  if (icon === "error" || icon === "danger") return "danger";
  if (icon === "warning") return "warning";
  if (icon === "info") return "info";
  return "neutral";
};

const toneRingClasses: Record<PopupTone, string> = {
  neutral: "ring-default",
  info: "ring-default",
  success: "ring-default",
  warning: "ring-[color:color-mix(in_srgb,var(--status-warning)_30%,transparent)]",
  danger: "ring-[var(--border-danger)]",
};

const toneIconConfig: Record<
  PopupTone,
  { Icon: typeof Info; className: string }
> = {
  neutral: { Icon: Info, className: "text-secondary" },
  info: { Icon: Info, className: "text-accent" },
  success: { Icon: CheckCircle2, className: "text-status-success" },
  warning: { Icon: AlertTriangle, className: "text-status-warning" },
  danger: { Icon: AlertCircle, className: "text-status-danger" },
};

const Popup: React.FC = () => {
  const { isOpen, popupHeader, popupMessage, popupIcon, hidePopup } =
    usePopup();

  const tone = resolveTone(popupIcon);
  const { Icon: ToneIcon, className: iconClassName } = toneIconConfig[tone];

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        hidePopup();
      }, 5000);

      return () => clearTimeout(timer);
    }
  }, [isOpen, hidePopup]);

  return (
    <div
      aria-live={tone === "danger" || tone === "warning" ? "assertive" : "polite"}
      className="pointer-events-none fixed inset-0 z-50 m-3 flex items-end p-3 sm:items-end"
    >
      <div className="flex w-full flex-col items-center space-y-3 sm:items-end">
        <Transition
          show={isOpen}
          enter="ease-out duration-200"
          enterFrom="opacity-0 translate-y-2 sm:scale-95"
          enterTo="opacity-100 translate-y-0 sm:scale-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100 translate-y-0 sm:scale-100"
          leaveTo="opacity-0 translate-y-2 sm:scale-95"
        >
          <div
            role={tone === "danger" || tone === "warning" ? "alert" : "status"}
            className={twMerge(
              "pointer-events-auto relative w-full max-w-[360px] overflow-hidden rounded-card bg-surface p-3.5 text-primary shadow-floating ring-1 ring-inset transition",
              toneRingClasses[tone],
            )}
          >
            <div className="flex items-start gap-2.5 pr-6">
              <div className={twMerge("mt-0.5 flex-shrink-0", iconClassName)}>
                <ToneIcon aria-hidden="true" className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-primary">
                  {popupHeader}
                </p>
                {popupMessage && (
                  <p className="mt-1 text-xs text-secondary">{popupMessage}</p>
                )}
              </div>
              <button
                type="button"
                onClick={hidePopup}
                className="absolute right-2 top-2 inline-flex h-control-xs w-control-xs items-center justify-center rounded-[var(--radius-sm)] text-secondary transition-colors hover:bg-surface-hover hover:text-primary active:bg-surface-pressed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-ring"
              >
                <span className="sr-only">Close</span>
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  );
};

export default Popup;
