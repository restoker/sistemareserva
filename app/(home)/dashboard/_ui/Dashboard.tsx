'use client';

import { Avatar, Button, cn, Spacer } from '@heroui/react'
import React, { useState } from 'react'
// import Sidebar from './sidebar';
import { Icon } from '@iconify/react';
// import { sectionItems } from './sidebar-items';
import Image from 'next/image';
import { signOut, useSession } from 'next-auth/react';
import SidebarAuxiliar from './SidebarAuxiliar';

const Dashboard = ({ children }: { children: React.ReactNode }) => {
    const [isHidden, setIsHidden] = useState(false);
    const { data } = useSession();
    const user = data?.user;
    // const [isMounted, setIsMounted] = useState(false);
    return (
        <div className="dark flex h-full min-h-svh w-full bg-zinc-800 overflow-x-hidden overflow-y-scroll">
            <div
                className={cn(
                    "relative flex h-full w-72 max-w-[288px] flex-1 flex-col py-6 transition-[transform,opacity,margin] duration-250 ease-in-out",
                    {
                        "-ml-72 -translate-x-72": isHidden,
                    },
                )}
            >
                <div className="flex items-center gap-2 px-2">
                    <div className="flex h-10 w-10 items-center justify-center">
                        <Image className='w-10 h-10' src="/img/logo.svg" alt="Logo" sizes='100vw' width={0} height={0} />
                    </div>
                    <span className="text-small font-bold uppercase text-white">Sol del Oriente</span>
                </div>
                <Spacer y={2} />
                <div className="flex justify-center items-center gap-3 px-6 pb-8">
                    <Avatar isBordered size="sm" src="https://i.pravatar.cc/150?u=a04258114e29026708c" />
                    <div className="flex flex-col">
                        <p className="text-small font-medium text-white">{user?.name}</p>
                        <p className="text-tiny text-default-600">{user?.role}</p>
                    </div>
                </div>
                <Spacer y={4} />
                {/* <ScrollShadow className="-mr-6 h-full max-h-full py-6 pr-6">z */}
                {/* <Sidebar defaultSelectedKey="reservas" items={sectionItems} /> */}
                <SidebarAuxiliar />
                {/* </ScrollShadow> */}
                <Spacer y={4} />
                <div className="mt-auto flex flex-col">
                    {/* <Button
                        fullWidth
                        className="justify-start text-default-800 data-[hover=true]:text-white data-[hover=true]:bg-default-300"
                        startContent={
                            <Icon className="text-default-900" icon="solar:info-circle-line-duotone" width={24} />
                        }
                        variant="light"
                    >
                        Help & Information
                    </Button> */}
                    <Button
                        className="dark justify-start text-default-800 data-[hover=true]:text-white data-[hover=true]:bg-default-300"
                        startContent={
                            <Icon
                                className="rotate-180 text-default-900"
                                icon="solar:minus-circle-line-duotone"
                                width={24}
                            />
                        }
                        variant="light"
                        onPress={() => signOut()}
                    >
                        Log Out
                    </Button>
                </div>
            </div>
            <div className="w-full min-w-0 flex-1 flex-col p-4 border-l border-white/10 overflow-x-hidden">
                <header className="flex items-center gap-3 rounded-medium border-small border-divider p-4">
                    <Button isIconOnly size="sm" variant="light" onPress={() => setIsHidden(!isHidden)}>
                        <Icon
                            className="text-default-500"
                            height={24}
                            icon="solar:sidebar-minimalistic-outline"
                            width={24}
                        />
                    </Button>
                    <h2 className="text-medium font-medium text-default-700">Overview</h2>
                </header>
                <main className="w-full min-w-0 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    )
}

export default Dashboard