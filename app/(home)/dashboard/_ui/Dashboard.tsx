'use client';

import { cn } from '@heroui/react';
import React, { useState } from 'react';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import SidebarAuxiliar from './SidebarAuxiliar';
import {
    Bars3Icon,
    ArrowRightCircleIcon,
} from '@heroicons/react/24/outline';

const Dashboard = ({ children }: { children: React.ReactNode }) => {
    const [isHidden, setIsHidden] = useState(false);
    const { data } = useSession();
    const user = data?.user;

    return (
        <div className="dark flex h-screen min-h-screen w-full bg-zinc-950 text-zinc-100 overflow-hidden">
            {/* Sidebar Shell */}
            <aside
                className={cn(
                    'relative flex h-full w-64 max-w-[256px] shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 transition-[transform,margin] duration-200 ease-in-out z-30 select-none',
                    {
                        '-ml-64': isHidden,
                    }
                )}
            >
                {/* 1. Brand Header */}
                <div className="flex h-14 items-center justify-between px-4 border-b border-zinc-800 shrink-0">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="size-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                            <Image
                                className="size-4.5 object-contain"
                                src="/img/logo.svg"
                                alt="Logo Sol del Oriente"
                                width={18}
                                height={18}
                            />
                        </div>
                        <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold text-zinc-100 tracking-tight truncate">
                                Sol del Oriente
                            </span>
                            <span className="text-[11px] text-zinc-500 truncate">
                                Gestión Hotelera
                            </span>
                        </div>
                    </div>
                </div>

                {/* 2. Navigation Container */}
                <div className="flex-1 min-h-0 flex flex-col">
                    <SidebarAuxiliar />
                </div>

                {/* 3. Pinned User & Session Footer */}
                <div className="mt-auto border-t border-zinc-800 p-3 shrink-0">
                    <div className="flex items-center justify-between gap-2.5 rounded-lg p-2 bg-zinc-900/40 border border-zinc-800/80">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {user?.image ? (
                                <img
                                    src={user.image}
                                    alt={user?.name || 'Usuario'}
                                    className="size-8 rounded-md object-cover border border-zinc-800"
                                />
                            ) : (
                                <div className="size-8 rounded-md bg-zinc-800 border border-zinc-700/60 flex items-center justify-center text-xs font-semibold text-zinc-200 shrink-0">
                                    {user?.name ? user.name.slice(0, 2).toUpperCase() : 'SO'}
                                </div>
                            )}
                            <div className="flex flex-col min-w-0">
                                <p className="text-xs font-medium text-zinc-200 truncate">
                                    {user?.name || 'Personal'}
                                </p>
                                <p className="text-[11px] text-zinc-500 capitalize truncate">
                                    {user?.role || 'Recepcionista'}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => signOut()}
                            title="Cerrar sesión"
                            aria-label="Cerrar sesión"
                            className="size-7 rounded-md text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors flex items-center justify-center shrink-0 cursor-pointer"
                        >
                            <ArrowRightCircleIcon className="size-4" />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden bg-zinc-900">
                <header className="h-14 px-4 sm:px-6 border-b border-zinc-800 bg-zinc-950 flex items-center justify-between shrink-0">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setIsHidden(!isHidden)}
                            className="size-8 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                            title={isHidden ? 'Mostrar menú lateral' : 'Ocultar menú lateral'}
                            aria-label={isHidden ? 'Mostrar menú lateral' : 'Ocultar menú lateral'}
                        >
                            <Bars3Icon className="size-4" />
                        </button>
                        <span className="text-xs text-zinc-400 font-medium">
                            Panel de Recepción y Control
                        </span>
                    </div>
                </header>

                <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 overscroll-contain">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default Dashboard;
