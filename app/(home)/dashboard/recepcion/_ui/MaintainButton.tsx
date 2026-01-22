'use client';

import { useState } from 'react';
import { addToast, Button, ButtonGroup, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@heroui/react'
import { useAction } from 'next-safe-action/hooks';
import { changeStateRoomAction } from '@/server/actions/change-state-room-action';

export const ChevronDownIcon = () => {
    return (
        <svg fill="none" height="14" viewBox="0 0 24 24" width="14" xmlns="http://www.w3.org/2000/svg">
            <path
                d="M17.9188 8.17969H11.6888H6.07877C5.11877 8.17969 4.63877 9.33969 5.31877 10.0197L10.4988 15.1997C11.3288 16.0297 12.6788 16.0297 13.5088 15.1997L15.4788 13.2297L18.6888 10.0197C19.3588 9.33969 18.8788 8.17969 17.9188 8.17969Z"
                fill="currentColor"
            />
        </svg>
    );
};

const MaintainButton = ({ idRoom, estado }: { idRoom: string; estado: 'libre' | 'limpieza' | 'mantenimiento' }) => {
    const [selectedOption, setSelectedOption] = useState<Set<string>>(new Set([estado === 'mantenimiento' ? 'reparar' : estado === 'libre' ? 'libre' : 'limpiar']));
    const [loading, setLoading] = useState(false)

    const descriptionsMap: Record<string, string> = {
        libre: "Libre",
        limpiar: "Limpiar la habitación",
        reparar: "Reparar la habitación",
    };

    const labelsMap: Record<string, string> = {
        libre: "Libre",
        limpiar: "Limpiar",
        reparar: "Reparar",
    };
    // Convert the Set to an Array and get the first value.
    const selectedOptionValue = Array.from(selectedOption)[0];

    const { execute, status } = useAction(changeStateRoomAction, {
        onExecute: () => {
            setLoading(true);
        },
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Operación exitosa',
                        description: data.msg,
                        color: 'success',
                    });
                }
            }
        },
        onError: (error) => {
            console.log(error);
        },
        onSettled: () => {
            setLoading(false);
        }
    })

    return (
        <>
            {loading
                ?
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
                </div>
                :
                null
            }
            <ButtonGroup variant="shadow">
                <Button className='w-10'>{labelsMap[selectedOptionValue]}</Button>
                <Dropdown placement="top-end">
                    <DropdownTrigger>
                        <Button isIconOnly>
                            <ChevronDownIcon />
                        </Button>
                    </DropdownTrigger>
                    <DropdownMenu
                        disallowEmptySelection
                        aria-label="Merge options"
                        className="max-w-[300px]"
                        selectedKeys={selectedOption}
                        selectionMode="single"
                        onSelectionChange={(keys) => {
                            setSelectedOption(new Set(keys as string));
                            if (keys.anchorKey === 'libre') {
                                execute({ idRoom, estado: 'libre' });
                            }
                            if (keys.anchorKey === 'limpiar') {
                                execute({ idRoom, estado: 'limpieza' });
                            }
                            if (keys.anchorKey === 'reparar') {
                                execute({ idRoom, estado: 'reparar' });
                            }
                        }}
                    >
                        <DropdownItem key="libre" description={descriptionsMap["libre"]}>
                            {labelsMap["libre"]}
                        </DropdownItem>
                        <DropdownItem
                            key="limpiar"
                            description={descriptionsMap["limpiar"]}
                        >
                            {labelsMap["limpiar"]}
                        </DropdownItem>
                        <DropdownItem key="reparar" description={descriptionsMap["reparar"]}>
                            {labelsMap["reparar"]}
                        </DropdownItem>
                    </DropdownMenu>
                </Dropdown>
            </ButtonGroup>
        </>
    )
}

export default MaintainButton