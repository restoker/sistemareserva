'use client';

import { CheckboxGroup, Input, NumberInput, Select, SelectItem } from '@heroui/react'
import { useState } from 'react';
import { CustomCheckbox } from './CustomCheckbox';

export interface CategoriaHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}
export interface AmenitiesHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}

const FormNewHabitacion = ({ nivel, categorias, amenities }: { nivel: number, categorias: CategoriaHabitacion[], amenities: AmenitiesHabitacion[] }) => {
    const [groupSelected, setGroupSelected] = useState<string[]>([]);
    const niveles = Array.from({ length: nivel }, (_, i) => ({ key: i + 1, label: `Nivel ${i + 1}` }));


    // generate a arrar of numbers from 1 to 99999
    // console.log(niveles);
    return (
        <>
            <form className="space-y-6 p-6">
                <div>
                    <label htmlFor="numero" className="block text-sm/6 font-medium text-gray-100">
                        Numero de habitación
                    </label>
                    <div className="mt-2">
                        {/* <input
                            id="nombre"
                            name="nombre"
                            type="text"
                            required
                            autoComplete="email"
                            className="block w-full rounded-md bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 outline-white/10 placeholder:text-gray-500 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-500 sm:text-sm/6"
                        /> */}
                        <NumberInput
                            aria-label='numero'
                            required
                            isClearable
                            name="numero"
                            className="max-w-md"
                            placeholder="No. habitación"
                            minValue={1}
                            maxValue={99999}
                            errorMessage="El valor debe ser mayor a 1"
                            classNames={{
                                input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                clearButton: 'text-red-400 hover:text-red-400',
                                label: '!text-gray-400',
                            }}
                        />
                    </div>
                </div>

                <div>
                    <label htmlFor="nombre" className="block text-sm/6 font-medium text-gray-100">
                        Nivel habitación
                    </label>
                    <div className="mt-2">
                        <Select
                            required
                            className="max-w-lg"
                            items={niveles}
                            placeholder="Selecciona un nivel"
                            classNames={{
                                selectorIcon: 'text-gray-300',
                            }}
                        >
                            {(nivel) => <SelectItem key={nivel.key}>{nivel.label}</SelectItem>}
                        </Select>
                    </div>
                </div>
                <div>
                    <label htmlFor="nombre" className="block text-sm/6 font-medium text-gray-100">
                        Categoria habitación
                    </label>
                    <div className="mt-2">
                        <Select
                            required
                            className="max-w-md"
                            items={categorias}
                            placeholder="Selecciona una categoria"
                            classNames={{
                                selectorIcon: 'text-gray-300',
                            }}
                        >
                            {(categoria) => <SelectItem key={categoria.id}>{categoria.nombre}</SelectItem>}
                        </Select>
                    </div>
                </div>


                <div>
                    <div className="flex items-center justify-between">
                        <label htmlFor="precio" className="block text-sm/6 font-medium text-gray-100">
                            Precio
                        </label>
                    </div>
                    <div className="mt-2">
                        <NumberInput
                            aria-label='precio'
                            // label='Nº'
                            required
                            isClearable
                            name='precio'
                            className="max-w-md"
                            placeholder="Precio"
                            minValue={1}
                            maxValue={99999999}
                            errorMessage="El valor debe ser mayor a 1"
                            classNames={{
                                input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                clearButton: 'text-red-400 hover:text-red-400',
                                label: '!text-gray-400',
                            }}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between">
                        <label htmlFor="descripcion" className="block text-sm/6 font-medium text-gray-100">
                            Descripcion
                        </label>
                    </div>
                    <div className="mt-2">
                        <Input
                            required
                            label="Descripcion"
                            type="text"
                            name="descripcion"
                            classNames={{
                                input: 'bg-white/5 px-3 py-1.5 text-base text-white outline-1 -outline-offset-1 placeholder:text-gray-500 sm:text-sm/6',
                                clearButton: 'text-red-400 hover:text-red-400',
                                label: '!text-gray-400',
                            }}
                        />
                    </div>
                </div>

                <div>
                    <div className="flex flex-col gap-1 w-full">
                        <CheckboxGroup
                            className="gap-1"
                            label="Select amenities"
                            orientation="horizontal"
                            value={groupSelected}
                            onChange={setGroupSelected}
                        >
                            {/* <CustomCheckbox value="wifi">Wifi</CustomCheckbox>
                            <CustomCheckbox value="tv">TV</CustomCheckbox>
                            <CustomCheckbox value="kitchen">Kitchen</CustomCheckbox>
                            <CustomCheckbox value="parking">Parking</CustomCheckbox>
                            <CustomCheckbox value="pool">Pool</CustomCheckbox>
                            <CustomCheckbox value="gym">Gym</CustomCheckbox> */}
                            {amenities.map((amenity) => (
                                <CustomCheckbox key={amenity.id} value={amenity.nombre}>
                                    {amenity.nombre}
                                </CustomCheckbox>
                            ))}
                        </CheckboxGroup>
                        <p className="mt-4 ml-1 text-default-500">Selected: {groupSelected.join(", ")}</p>
                    </div>

                </div>




                <div>
                    <button
                        type="submit"
                        className="flex w-full justify-center rounded-md bg-indigo-500 px-3 py-1.5 text-sm/6 font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
                    >
                        Sign in
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormNewHabitacion