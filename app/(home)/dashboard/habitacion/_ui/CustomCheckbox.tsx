'use client';

import { Chip, tv, useCheckbox, VisuallyHidden } from "@heroui/react";

export const CustomCheckbox = (props: any) => {
    const checkbox = tv({
        slots: {
            base: "border-zinc-800/80 bg-zinc-900/60 hover:bg-zinc-800/80 hover:border-zinc-700 transition-all duration-200 cursor-pointer py-1 px-3 rounded-xl border shadow-sm",
            content: "text-zinc-400 font-medium text-xs sm:text-sm",
        },
        variants: {
            isSelected: {
                true: {
                    base: "border-emerald-500/60 bg-emerald-500/15 hover:bg-emerald-500/25 hover:border-emerald-500 shadow-sm shadow-emerald-500/20",
                    content: "text-emerald-300 font-semibold pl-1",
                },
            },
            isFocusVisible: {
                true: {
                    base: "outline-none ring-2 ring-emerald-500 ring-offset-2 ring-offset-zinc-950",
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
        <label {...getBaseProps()}>
            <VisuallyHidden>
                <input {...getInputProps()} />
            </VisuallyHidden>
            <Chip
                classNames={{
                    base: styles.base(),
                    content: styles.content(),
                }}
                color="success"
                startContent={isSelected ? <CheckIcon className="ml-1" /> : null}
                variant="faded"
                {...getLabelProps()}
            >
                {children ? children : isSelected ? "Habilitado" : "Deshabilitado"}
            </Chip>
        </label>
    );
};

export const CheckIcon = (props: any) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.5}
            viewBox="0 0 24 24"
            width="1em"
            className="text-emerald-400"
            {...props}
        >
            <polyline points="20 6 9 17 4 12" />
        </svg>
    );
};