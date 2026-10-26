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
                    'h-9 border border-stone-800 bg-stone-900/90 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden disabled:opacity-50 cursor-pointer',
                    className
                )}
                aria-label="Cambiar estado de habitación"
            >
                {loading ? (
                    <div className="w-3 h-3 border-2 border-stone-400 border-t-transparent rounded-full animate-spin shrink-0" />
                ) : null}
                <span className="truncate">
                    {variant === 'compact' ? currentLabel : `Estado: ${currentLabel}`}
                </span>
                <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
            </MenuButton>

            <MenuItems
                transition
                anchor={{ to: 'top end', gap: 6 }}
                className="z-50 min-w-[210px] rounded-xl bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
            >
                <MenuItem>
                    {({ focus }) => (
                        <button
                            type="button"
                            onClick={() => handleStateChange('libre')}
                            className={cn(
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer',
                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300'
                            )}
                        >
                            <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                                <div className="font-medium text-stone-200">Marcar Disponible</div>
                                <div className="text-[11px] text-stone-400">Habitación lista para huéspedes</div>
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
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer',
                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300'
                            )}
                        >
                            <SparklesIcon className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                            <div>
                                <div className="font-medium text-stone-200">Enviar a Limpieza</div>
                                <div className="text-[11px] text-stone-400">Poner en cola de aseo</div>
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
                                'w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg text-xs transition-colors cursor-pointer',
                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300'
                            )}
                        >
                            <WrenchScrewdriverIcon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                            <div>
                                <div className="font-medium text-stone-200">Enviar a Mantenimiento</div>
                                <div className="text-[11px] text-stone-400">Reportar fallo o avería</div>
                            </div>
                        </button>
                    )}
                </MenuItem>
            </MenuItems>
        </Menu>
    );
};

export default MaintainButton;