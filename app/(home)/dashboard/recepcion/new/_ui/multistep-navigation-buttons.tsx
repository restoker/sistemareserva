import type { ButtonProps } from "@heroui/react";
import * as React from "react";
import { Button, cn } from "@heroui/react";
import { ArrowLeftIcon, ArrowRightIcon } from "@heroicons/react/24/outline";
import { ButtonWithBorderGradient } from "./button-with-border-gradient";
import type { ButtonWithBorderGradientProps } from "./button-with-border-gradient";

type MultistepNavigationButtonsProps = React.HTMLAttributes<HTMLDivElement> & {
  onBack?: () => void;
  onNext?: () => void;
  backButtonProps?: ButtonProps;
  nextButtonProps?: ButtonWithBorderGradientProps;
};

const MultistepNavigationButtons = React.forwardRef<
  HTMLDivElement,
  MultistepNavigationButtonsProps
>(({ className, onBack, onNext, backButtonProps, nextButtonProps, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "flex w-full items-center justify-between gap-3",
      className,
    )}
    {...props}
  >
    <Button
      className="h-10 rounded-md border border-zinc-300 bg-white px-4 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 disabled:opacity-45 transition-colors"
      variant="bordered"
      type="button"
      onPress={onBack}
      {...backButtonProps}
    >
      <ArrowLeftIcon className="size-4 text-zinc-600" aria-hidden="true" />
      <span>Anterior</span>
    </Button>
    <ButtonWithBorderGradient
      className="h-10 rounded-md bg-zinc-900 hover:bg-zinc-800 px-5 text-sm font-medium text-white disabled:opacity-45 transition-colors"
      type="button"
      onPress={onNext}
      {...nextButtonProps}
    >
      <span>{nextButtonProps?.children || "Continuar"}</span>
      <ArrowRightIcon className="size-4" aria-hidden="true" />
    </ButtonWithBorderGradient>
  </div>
));

MultistepNavigationButtons.displayName = "MultistepNavigationButtons";

export default MultistepNavigationButtons;
