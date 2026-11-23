"use client";

import type { ButtonProps } from "@heroui/react";
import { Button, cn } from "@heroui/react";

export type ButtonWithBorderGradientProps = ButtonProps & {
  background?: string;
};

export const ButtonWithBorderGradient = ({
  children,
  className,
  ...props
}: ButtonWithBorderGradientProps) => {
  return (
    <Button
      {...props}
      className={cn(
        "h-10 rounded-md bg-zinc-900 hover:bg-zinc-800 px-5 text-sm font-medium text-white disabled:opacity-45 transition-colors",
        className,
      )}
    >
      {children}
    </Button>
  );
};
