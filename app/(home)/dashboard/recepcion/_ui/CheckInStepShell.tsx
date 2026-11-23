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

export const CHECKIN_LIGHT_LABEL_CLASS =
    'text-sm font-medium text-zinc-800 flex items-center gap-1.5';

export const CHECKIN_LIGHT_CONTROL_WRAPPER_CLASS =
    'h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 transition-colors';

export const CHECKIN_LIGHT_SELECT_CLASS =
    'col-start-1 row-start-1 h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-8 text-sm text-zinc-950 outline-none hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors cursor-pointer';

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
    theme?: 'dark' | 'light';
}

/**
 * Shared neutral frame for Step 0 of reception check-in flows (direct and reserved).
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
            theme = 'dark',
            className,
            children,
            ...props
        },
        ref
    ) => {
        void _roomNumber;
        const isLight = theme === 'light';

        return (
            <div
                ref={ref}
                data-ui="checkin-form"
                {...props}
                className={cn(
                    'relative w-full max-w-4xl mx-auto text-left overflow-hidden',
                    isLight
                        ? 'rounded-lg border border-zinc-200 bg-white text-zinc-950'
                        : 'rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-100',
                    className
                )}
            >
                {loading && (
                    <div
                        role="status"
                        aria-live="polite"
                        className={cn(
                            'absolute inset-0 z-50 flex flex-col items-center justify-center gap-2.5',
                            isLight ? 'bg-white/85' : 'bg-zinc-950/90'
                        )}
                    >
                        <Spinner size="md" color="default" />
                        <span
                            className={cn(
                                'text-sm font-medium',
                                isLight ? 'text-zinc-800' : 'text-zinc-200'
                            )}
                        >
                            {loadingText}
                        </span>
                    </div>
                )}

                <header
                    className={cn(
                        'border-b px-5 py-4 sm:px-6',
                        isLight
                            ? 'border-zinc-200 bg-zinc-50/70'
                            : 'border-zinc-800 bg-zinc-900/50'
                    )}
                >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                            <h2
                                className={cn(
                                    'text-lg font-semibold tracking-tight',
                                    isLight ? 'text-zinc-950' : 'text-zinc-100 sm:text-xl'
                                )}
                            >
                                {title}
                            </h2>
                            <p
                                className={cn(
                                    'mt-1 text-sm leading-relaxed',
                                    isLight ? 'text-zinc-600' : 'text-zinc-400'
                                )}
                            >
                                {subtitle}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0 sm:pt-0.5">
                            {modeLabel && (
                                <span
                                    className={cn(
                                        'rounded-md border px-2.5 py-1 text-xs font-medium',
                                        isLight
                                            ? 'border-zinc-200 bg-white text-zinc-800'
                                            : 'border-zinc-800 bg-zinc-900 text-zinc-200'
                                    )}
                                >
                                    {modeLabel}
                                </span>
                            )}
                            {roomCategory && (
                                <span
                                    className={cn(
                                        'rounded-md border px-2.5 py-1 text-xs',
                                        isLight
                                            ? 'border-zinc-200 bg-white text-zinc-700'
                                            : 'border-zinc-800 bg-zinc-900 text-zinc-300'
                                    )}
                                >
                                    {roomCategory}
                                </span>
                            )}
                            <span
                                className={cn(
                                    'rounded-md border px-2.5 py-1 text-xs tabular-nums',
                                    isLight
                                        ? 'border-zinc-200 bg-white text-zinc-700'
                                        : 'border-zinc-800 bg-zinc-900 text-zinc-300'
                                )}
                            >
                                Máx. {roomCapacity} {roomCapacity === 1 ? 'persona' : 'personas'}
                            </span>
                        </div>
                    </div>

                    {headerExtra && (
                        <div
                            className={cn(
                                'mt-3 pt-3 border-t',
                                isLight ? 'border-zinc-200' : 'border-zinc-800/80'
                            )}
                        >
                            {headerExtra}
                        </div>
                    )}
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
    theme?: 'dark' | 'light';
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
    theme = 'dark',
}: GuestCountFieldProps) {
    const current = Number.isFinite(Number(value)) ? Number(value) : 0;
    const isLight = theme === 'light';

    return (
        <div className="flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                <label
                    htmlFor={id}
                    className={isLight ? CHECKIN_LIGHT_LABEL_CLASS : CHECKIN_LABEL_CLASS}
                >
                    <UsersIcon
                        className={cn(
                            'w-4 h-4 shrink-0',
                            isLight ? 'text-zinc-500' : 'text-zinc-400'
                        )}
                    />
                    <span>
                        Cantidad de huéspedes{' '}
                        <span className={isLight ? 'text-rose-700' : 'text-rose-400'}>*</span>
                    </span>
                </label>
                <span
                    className={cn(
                        'text-xs tabular-nums shrink-0',
                        isLight ? 'text-zinc-600' : 'text-zinc-400'
                    )}
                >
                    Capacidad: {capacity}
                </span>
            </div>

            <div
                className={cn(
                    'h-10 flex items-center min-w-0 border transition-colors overflow-hidden',
                    isLight
                        ? cn(
                              'rounded-md bg-white hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900',
                              emphasized && current <= 0 ? 'border-zinc-400' : 'border-zinc-300'
                          )
                        : cn(
                              'rounded-lg bg-zinc-900 focus-within:border-zinc-300',
                              emphasized && current <= 0 ? 'border-zinc-500' : 'border-zinc-700'
                          )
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
                    className={cn(
                        'flex-1 min-w-0 bg-transparent px-3 text-sm font-medium outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                        isLight
                            ? 'text-zinc-950 placeholder:text-zinc-500'
                            : 'text-zinc-100 placeholder:text-zinc-500'
                    )}
                />
                <span
                    className={cn(
                        'text-xs select-none pr-3 shrink-0',
                        isLight ? 'text-zinc-500' : 'text-zinc-400'
                    )}
                >
                    {current === 1 ? 'persona' : 'personas'}
                </span>
                <button
                    type="button"
                    onClick={() => onChange(Math.max(1, current - 1))}
                    disabled={current <= 1}
                    aria-label="Reducir cantidad de personas"
                    className={cn(
                        'h-full w-10 border-l transition-colors flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                        isLight
                            ? 'border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 active:bg-zinc-100'
                            : 'border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white active:bg-zinc-700'
                    )}
                >
                    <MinusIcon className="w-4 h-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onChange(Math.max(1, current + 1))}
                    aria-label="Aumentar cantidad de personas"
                    className={cn(
                        'h-full w-10 border-l transition-colors flex items-center justify-center shrink-0 cursor-pointer',
                        isLight
                            ? 'border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 active:bg-zinc-100'
                            : 'border-zinc-800 text-zinc-300 hover:bg-zinc-800 hover:text-white active:bg-zinc-700'
                    )}
                >
                    <PlusIcon className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
