'use client';

import React from 'react'
import { Habitacion } from '@/interfaces';
import Link from 'next/link';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';

const ResepcionLayout = ({ children, rooms }: { children: React.ReactNode, rooms: Habitacion[] }) => {
    return (
        <div className="h-full w-full flex-col">
            <header className="relative z-20 flex flex-col gap-2 rounded-medium bg-default-50 px-4 pb-3 pt-2 md:pt-3">
                <div className="flex items-center gap-1 md:hidden md:gap-2">
                    <h2 className="text-large font-medium text-white">Habitaciones</h2>
                    <span className="text-small text-white">({rooms.length})</span>
                </div>
                <div className="flex  items-center justify-between gap-2 ">
                    <div className="flex flex-row gap-2">
                        <div className="hidden items-center gap-1 md:flex">
                            <h2 className="text-medium font-medium text-white">Habitaciones</h2>
                            <span className="text-small text-white">({rooms.length})</span>
                        </div>
                    </div>
                    <div className="-ml-2 flex w-full flex-wrap items-center justify-start gap-2 md:ml-0 md:justify-end">
                        {/* <PopoverFilterWrapper title="Pricing Range" className='dark'>
                            <PriceSlider
                                aria-label="Pricing Filter"
                                range={{
                                    min: 0,
                                    defaultValue: [100, 500],
                                    max: 2000,
                                    step: 1,
                                }}
                            />
                        </PopoverFilterWrapper> */}
                        {/* <PopoverFilterWrapper title="Color" className='dark'>
                            <RadioGroup
                                aria-label="Color"
                                classNames={{
                                    wrapper: "gap-2",
                                }}
                                orientation="horizontal"
                            >
                                <ColorRadioItem color="#3F3F46" tooltip="Gray" value="gray" />
                                <ColorRadioItem color="#F31260" tooltip="Red" value="red" />
                                <ColorRadioItem color="#006FEE" tooltip="Blue" value="blue" />
                                <ColorRadioItem color="#17C964" tooltip="Green" value="green" />
                                <ColorRadioItem color="#F5A524" tooltip="Yellow" value="yellow" />
                                <ColorRadioItem color="#222222" tooltip="Black" value="black" />
                                <ColorRadioItem color="#ffffff" tooltip="White" value="white" />
                            </RadioGroup>
                        </PopoverFilterWrapper> */}
                        {/* <PopoverFilterWrapper title="Size">
                            <CheckboxGroup
                                aria-label="Select size"
                                className="gap-1"
                                orientation="horizontal"
                            >
                                <TagGroupItem value="35">35</TagGroupItem>
                                <TagGroupItem value="36">36</TagGroupItem>
                                <TagGroupItem value="37">37</TagGroupItem>
                                <TagGroupItem value="38">38</TagGroupItem>
                                <TagGroupItem value="39">39</TagGroupItem>
                                <TagGroupItem value="40">40</TagGroupItem>
                                <TagGroupItem value="41">41</TagGroupItem>
                                <TagGroupItem value="42">42</TagGroupItem>
                                <TagGroupItem value="43">43</TagGroupItem>
                                <TagGroupItem value="44">44</TagGroupItem>
                                <TagGroupItem value="45">45</TagGroupItem>
                                <TagGroupItem value="46">46</TagGroupItem>
                            </CheckboxGroup>
                        </PopoverFilterWrapper> */}
                        {/* <PopoverFilterWrapper title="Rating">
                            <RatingRadioGroup className="w-72" />
                        </PopoverFilterWrapper> */}
                        {/* <PopoverFilterWrapper title="Categoria" className='dark'>
                            <CheckboxGroup
                                aria-label="Select category"
                                className="gap-1"
                                orientation="horizontal"
                            >
                                <TagGroupItem value="simple">simple</TagGroupItem>
                                <TagGroupItem value="doble">doble</TagGroupItem>
                                <TagGroupItem value="triple">triple</TagGroupItem>
                                <TagGroupItem value="slippers">Slippers</TagGroupItem>
                                <TagGroupItem value="basketball">Basketball</TagGroupItem>
                                <TagGroupItem value="running">Running</TagGroupItem>
                                <TagGroupItem value="football">Football</TagGroupItem>
                                <TagGroupItem value="paddle">Paddle</TagGroupItem>
                                <TagGroupItem value="tennis">Tennis</TagGroupItem>
                                <TagGroupItem value="golf">Golf</TagGroupItem>
                            </CheckboxGroup>
                        </PopoverFilterWrapper> */}
                        {/* <Select
                            aria-label="Sort by"
                            classNames={{
                                base: "items-center justify-end max-w-fit",
                                value: "w-[112px]",
                                popoverContent: "bg-zinc-800 text-white",
                            }}
                            defaultSelectedKeys={["disponibles"]}
                            labelPlacement="outside-left"
                            placeholder="disponibilidad"
                            variant="bordered"
                        >
                            <SelectItem key="disponibles">
                                Disponibles
                            </SelectItem>
                            <SelectItem key="reservadas">
                                Reservadas
                            </SelectItem>
                            <SelectItem key="limpieza">
                                Limpieza
                            </SelectItem>
                        </Select> */}
                        <Link
                            className='text-lime-400 font-bold hover:text-lime-300 flex items-center gap-2 group animate-bounce'
                            href={'/dashboard/recepcion/filter'}
                        >
                            <MagnifyingGlassIcon className='size-5 group-hover:text-lime-300' />
                            Filtrar rooms
                        </Link>
                    </div>
                </div>
            </header>
            <main className="mt-4 h-full w-full px-1">
                {/* List of applied filters */}
                {/* <div className="mb-4 mt-2 flex flex-wrap items-center gap-2">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <Chip
                            key={index}
                            classNames={{
                                content: "text-default-700",
                                closeButton: "text-default-500",
                            }}
                            variant="flat"
                            onClose={() => { }}
                        >
                            Filter {index + 1}
                        </Chip>
                    ))}
                </div> */}
                <div className="block ">
                    {/* Put your content here */}
                    {children}
                </div>
            </main>
        </div>
    )
}

export default ResepcionLayout