import { Loader2 } from "lucide-react";
import { twMerge } from "tailwind-merge";

const LoadingSpinner = ({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) => {
  return (
    <Loader2
      className={twMerge(
        "animate-spin",
        size === "sm" && "h-3 w-3",
        size === "md" && "h-4 w-4",
        size === "lg" && "h-5 w-5",
        className,
      )}
      aria-hidden="true"
    />
  );
};

export default LoadingSpinner;
