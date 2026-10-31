'use client';

import { Chip, tv, useCheckbox, VisuallyHidden } from "@heroui/react";
import { CheckIcon } from "@heroicons/react/24/outline";

export const CustomCheckbox = (props: any) => {
    const checkbox = tv({
        slots: {
            base: "border-stone-800 bg-stone-950/80 hover:bg-stone-900 hover:border-stone-700 transition-colors cursor-pointer py-1.5 px-3 rounded-lg border select-none",
            content: "text-stone-400 text-xs",
        },
        variants: {
            isSelected: {
                true: {
                    base: "border-emerald-700/80 bg-emerald-950/60 hover:bg-emerald-950/80 hover:border-emerald-600",
                    content: "text-emerald-300 font-medium pl-0.5",
                },
            },
            isFocusVisible: {
                true: {
                    base: "outline-hidden ring-2 ring-emerald-500 ring-offset-1 ring-offset-stone-950",
                },
            },
        },
    });

    const { children, isSelected, isFocusVisible, getBaseProps, getLabelProps, getInputProps } =
        useCheckbox({
            ...props,
        });

    const styles = checkbox({ isSelected, isFocusVisible });

    return (
        <label {...getBaseProps()} className="inline-block">
            <VisuallyHidden>
                <input {...getInputProps()} />
            </VisuallyHidden>
            <Chip
                classNames={{
                    base: styles.base(),
                    content: styles.content(),
                }}
                color="success"
                startContent={
                    isSelected ? (
                        <CheckIcon className="w-3.5 h-3.5 text-emerald-400 stroke-2" />
                    ) : null
                }
                variant="faded"
                {...getLabelProps()}
            >
                {children ? children : isSelected ? "Habilitado" : "Deshabilitado"}
            </Chip>
        </label>
    );
};
