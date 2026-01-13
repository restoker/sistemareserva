'use client';

import { useState } from 'react';
import { Button, ButtonGroup, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from '@heroui/react'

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

const MaintainButton = () => {
    const [selectedOption, setSelectedOption] = useState<Set<string>>(new Set(["nada"]));

    const descriptionsMap: Record<string, string> = {
        nada:
            "Ninguna acción",
        limpieza:
            "Limpiar la habitación",
        reparar: "Reparar la habitación",
    };

    const labelsMap: Record<string, string> = {
        nada: "Ninguna",
        limpieza: "Limpieza",
        reparar: "Reparar",
    };

    // Convert the Set to an Array and get the first value.
    const selectedOptionValue = Array.from(selectedOption)[0];

    return (
        <div>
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
                        onSelectionChange={(keys) => setSelectedOption(new Set(keys as string))}
                    >
                        <DropdownItem key="nada" description={descriptionsMap["nada"]}>
                            {labelsMap["nada"]}
                        </DropdownItem>
                        <DropdownItem key="limpieza" description={descriptionsMap["limpieza"]}>
                            {labelsMap["limpieza"]}
                        </DropdownItem>
                        <DropdownItem key="reparar" description={descriptionsMap["reparar"]}>
                            {labelsMap["reparar"]}
                        </DropdownItem>
                    </DropdownMenu>
                </Dropdown>
            </ButtonGroup>
        </div>
    )
}

export default MaintainButton