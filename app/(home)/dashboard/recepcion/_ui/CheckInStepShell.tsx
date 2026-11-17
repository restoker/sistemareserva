'use client';

import React from 'react';
import { Spinner, cn } from '@heroui/react';
import { MinusIcon, PlusIcon, UsersIcon } from '@heroicons/react/24/outline';

export const CHECKIN_LABEL_CLASS =
    'text-[13px] font-medium text-zinc-200 flex items-center gap-1.5';

export const CHECKIN_CONTROL_WRAPPER_CLASS =
    'h-10 flex items-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 focus-within:border-zinc-300 transition-colors';

export const CHECKIN_SELECT_CLASS =
    'col-start-1 row-start-1 h-10 w-full appearance-none rounded-lg border border-zinc-700 bg-zinc-900 pl-3 pr-8 text-sm text-zinc-100 outline-none focus:border-zinc-300 transition-colors cursor-pointer';

interface CheckInStepShellProps extends React.HTMLAttributes<HTMLDivElement> {
    roomNumber?: number;
    roomCategory?: string | null;
    roomCapacity: number;
    modeLabel?: string;
    title: string;
    subtitle: string;
    headerExtra?: React.ReactNode;
    loading?: boolean;
    loadingText?: string;
}

/**
 * Shared dark neutral frame for Step 0 of reception check-in flows (direct and reserved).
 */
export const CheckInStepShell = React.forwardRef<HTMLDivElement, CheckInStepShellProps>(
    (
        {
            roomNumber: _roomNumber,
            roomCategory,
            roomCapacity,
            modeLabel,
            title,
            subtitle,
            headerExtra,
            loading = false,
            loadingText = 'Procesando solicitud...',
            className,
            children,
            ...props
        },
        ref
    ) => {
        void _roomNumber;
        return (
            <div
                ref={ref}
                data-ui="checkin-form"
                {...props}
                className={cn(
                    'relative w-full max-w-4xl mx-auto rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100 text-left overflow-hidden',
                    className
                )}
            >
                {loading && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-2.5 bg-zinc-950/90"
                    >
                        <Spinner size="md" color="default" />
                        <span className="text-sm font-medium text-zinc-200">{loadingText}</span>
                    </div>
                )}

                <header className="border-b border-zinc-800 bg-zinc-900/50 px-5 py-4 sm:px-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-zinc-100">
                                {title}
                            </h2>
                            <p className="mt-1 text-sm text-zinc-400 leading-relaxed">{subtitle}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-0.5">
                            {modeLabel && (
                                <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200">
                                    {modeLabel}
                                </span>
                            )}
                            {roomCategory && (
                                <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300">
                                    {roomCategory}
                                </span>
                            )}
                            <span className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 text-xs text-zinc-300 tabular-nums">
                                Máx. {roomCapacity} {roomCapacity === 1 ? 'persona' : 'personas'}
                            </span>
                        </div>
                    </div>

                    {headerExtra && <div className="mt-3 pt-3 border-t border-zinc-800/80">{headerExtra}</div>}
                </header>

                <div className="p-5 sm:p-6 space-y-6">{children}</div>
            </div>
        );
    }
);

CheckInStepShell.displayName = 'CheckInStepShell';

interface GuestCountFieldProps {
    id?: string;
    name?: string;
    value: number | undefined;
    capacity: number;
    onChange: (nextValue: number) => void;
    emphasized?: boolean;
}

/**
 * Numeric guest-count control with explicit +/- steppers and room-capacity context.
 */
export function GuestCountField({
    id = 'numHuespedes',
    name = 'numHuespedes',
    value,
    capacity,
    onChange,
    emphasized = false,
}: GuestCountFieldProps) {
    const current = Number.isFinite(Number(value)) ? Number(value) : 0;

    return (
        <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <label htmlFor={id} className={CHECKIN_LABEL_CLASS}>
                    <UsersIcon className="w-4 h-4 text-zinc-400 shrink-0" />
                    <span>
                        Cantidad de huéspedes <span className="text-rose-400">*</span>
                    </span>
                </label>
                <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                    Capacidad: {capacity}
                </span>
            </div>

            <div
                className={cn(
                    'h-10 flex items-center min-w-0 rounded-lg border bg-zinc-900 focus-within:border-zinc-300 transition-colors overflow-hidden',
                    emphasized && current <= 0 ? 'border-zinc-500' : 'border-zinc-700'
                )}
            >
                <input
                    id={id}
                    name={name}
                    type="number"
                    min={1}
                    step={1}
                    value={current || ''}
                    placeholder="1"
                    onChange={(e) => {
                        const raw = e.target.value;
                        if (raw === '') {
                            onChange(0);
                            return;
                        }
                        const parsed = Number(raw);
                        onChange(Number.isNaN(parsed) ? 0 : parsed);
                    }}
                    className="flex-1 min-w-0 bg-transparent px-3 text-sm font-medium text-zinc-100 placeholder:text-zinc-500 outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
                <span className="text-xs text-zinc-400 select-none pr-3 shrink-0">
                    {current === 1 ? 'persona' : 'personas'}
                </span>
                <button
                    type="button"
                    onClick={() => onChange(Math.max(1, current - 1))}
                    disabled={current <= 1}
                    aria-label="Reducir cantidad de personas"
                    className="h-full w-10 border-l border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white active:bg-zinc-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    <MinusIcon className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onChange(Math.max(1, current + 1))}
                    aria-label="Aumentar cantidad de personas"
                    className="h-full w-10 border-l border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white active:bg-zinc-700 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                >
                    <PlusIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
