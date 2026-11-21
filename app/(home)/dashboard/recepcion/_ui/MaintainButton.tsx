'use client';

import { useState } from 'react';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { addToast, cn } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { changeStateRoomAction } from '@/server/actions/change-state-room-action';
import {
    ChevronDownIcon,
    WrenchScrewdriverIcon,
    SparklesIcon,
    CheckCircleIcon,
} from '@heroicons/react/24/outline';

interface MaintainButtonProps {
    idRoom: string;
    estado: 'libre' | 'limpieza' | 'mantenimiento';
    className?: string;
    variant?: 'compact' | 'full';
}

const MaintainButton = ({ idRoom, estado, className, variant = 'compact' }: MaintainButtonProps) => {
    const [loading, setLoading] = useState(false);

    const { execute } = useAction(changeStateRoomAction, {
        onExecute: () => {
            setLoading(true);
        },
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Estado actualizado',
                    description: data.msg,
                    color: 'success',
                });
            } else if (data && !data.ok) {
                addToast({
                    title: 'Aviso',
                    description: data.msg || 'No se pudo actualizar el estado',
                    color: 'warning',
                });
            }
        },
        onError: () => {
            addToast({
                title: 'Error de conexión',
                description: 'Error al cambiar el estado de la habitación',
                color: 'danger',
            });
        },
        onSettled: () => {
            setLoading(false);
        },
    });

    const handleStateChange = (key: string) => {
        if (key === 'libre') execute({ idRoom, estado: 'libre' });
        if (key === 'limpiar') execute({ idRoom, estado: 'limpieza' });
        if (key === 'reparar') execute({ idRoom, estado: 'reparar' });
    };

    const currentLabel =
        estado === 'libre' ? 'Libre' : estado === 'limpieza' ? 'Limpieza' : 'Mantenimiento';

    return (
        <Menu as="div" className="relative inline-block text-left">
            <MenuButton
                disabled={loading}
                className={cn(
                    'h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:opacity-50 cursor-pointer',
                    className
                )}
                aria-label="Cambiar estado de habitación"
            >
                {loading ? (
                    <div className="size-3 border-2 border-zinc-400 border-t-zinc-900 rounded-full animate-spin shrink-0" />
                ) : null}
                <span className="truncate">
                    {variant === 'compact' ? currentLabel : `Estado: ${currentLabel}`}
                </span>
                <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
            </MenuButton>

            <MenuItems
                transition
                anchor={{ to: 'top end', gap: 6 }}
                className="z-50 min-w-[220px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
            >
                <MenuItem>
                    {({ focus }) => (
                        <button
                            type="button"
                            onClick={() => handleStateChange('libre')}
                            className={cn(
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-800'
                            )}
                        >
                            <CheckCircleIcon className="size-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <div className="font-medium text-zinc-950">Marcar disponible</div>
                                <div className="text-xs text-zinc-600">Habitación lista para huéspedes</div>
                            </div>
                        </button>
                    )}
                </MenuItem>

                <MenuItem>
                    {({ focus }) => (
                        <button
                            type="button"
                            onClick={() => handleStateChange('limpiar')}
                            className={cn(
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-800'
                            )}
                        >
                            <SparklesIcon className="size-4 text-sky-700 shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <div className="font-medium text-zinc-950">Enviar a limpieza</div>
                                <div className="text-xs text-zinc-600">Poner en cola de aseo</div>
                            </div>
                        </button>
                    )}
                </MenuItem>

                <MenuItem>
                    {({ focus }) => (
                        <button
                            type="button"
                            onClick={() => handleStateChange('reparar')}
                            className={cn(
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-800'
                            )}
                        >
                            <WrenchScrewdriverIcon className="size-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                            <div>
                                <div className="font-medium text-zinc-950">Enviar a mantenimiento</div>
                                <div className="text-xs text-zinc-600">Reportar fallo o avería</div>
                            </div>
                        </button>
                    )}
                </MenuItem>
            </MenuItems>
        </Menu>
    );
};

export default MaintainButton;