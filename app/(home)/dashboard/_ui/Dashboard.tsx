'use client';
import { Avatar, Button, cn, ScrollShadow, Spacer } from '@heroui/react'
import React, { useEffect, useState } from 'react'
import Sidebar from './sidebar';
import { Icon } from '@iconify/react';
import { sectionItems } from './sidebar-items';
import Image from 'next/image';

const Dashboard = ({ children }: { children: React.ReactNode }) => {
    const [isHidden, setIsHidden] = useState(false);
    // const [isMounted, setIsMounted] = useState(false);

    // useEffect(() => {
    //     setIsMounted(true);
    // }, []);

    // if (!isMounted) {
    //     return null;
    // }
    return (
        <div className="dark flex h-full min-h-192 w-full bg-zinc-950">
            <div
                className={cn(
                    "relative flex h-full w-72 max-w-[288px] flex-1 flex-col  border-divider p-6 transition-[transform,opacity,margin] duration-250 ease-in-out",
                    {
                        "-ml-72 -translate-x-72": isHidden,
                    },
                )}
            >
                <div className="flex items-center gap-2 px-2">
                    <div className="flex h-10 w-10 items-center justify-center">
                        <Image className='w-10 h-10' src="/img/logo.svg" alt="Logo" sizes='100vw' width={0} height={0} />
                    </div>
                    <span className="text-small font-bold uppercase">Sol del Oriente</span>
                </div>
                <Spacer y={8} />
                <div className="flex items-center gap-3 px-3">
                    <Avatar isBordered size="sm" src="https://i.pravatar.cc/150?u=a04258114e29026708c" />
                    <div className="flex flex-col">
                        <p className="text-small font-medium text-default-600">Doomsuelo</p>
                        <p className="text-tiny text-default-400">Admin</p>
                    </div>
                </div>
                <ScrollShadow className="-mr-6 h-full max-h-full py-6 pr-6">
                    <Sidebar defaultSelectedKey="reservas" items={sectionItems} />
                </ScrollShadow>
                <Spacer y={8} />
                <div className="mt-auto flex flex-col">
                    <Button
                        fullWidth
                        className="justify-start text-default-500 data-[hover=true]:text-foreground"
                        startContent={
                            <Icon className="text-default-500" icon="solar:info-circle-line-duotone" width={24} />
                        }
                        variant="light"
                    >
                        Help & Information
                    </Button>
                    <Button
                        className="justify-start text-default-500 data-[hover=true]:text-foreground"
                        startContent={
                            <Icon
                                className="rotate-180 text-default-500"
                                icon="solar:minus-circle-line-duotone"
                                width={24}
                            />
                        }
                        variant="light"
                    >
                        Log Out
                    </Button>
                </div>
            </div>
            <div className="w-full flex-1 flex-col p-4">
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
                <main className="">
                    {children}
                </main>
            </div>
        </div>
    )
}

export default Dashboard