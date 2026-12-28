import { twMerge } from "tailwind-merge";

const LabelIcon = ({
  colourCode,
  className,
}: {
  colourCode: string | null;
  className?: string;
}) => (
  <svg
    fill={colourCode ?? "var(--accent-pressed)"}
    className={twMerge("h-2 w-2 shrink-0", className)}
    viewBox="0 0 8 8"
    aria-hidden="true"
  >
    <circle cx={4} cy={4} r={4} />
  </svg>
);

export default LabelIcon;
