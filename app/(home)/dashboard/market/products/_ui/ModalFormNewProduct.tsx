'use client'

import { crearProductoSchema } from '@/types/crear-producto-schema';
import { GifIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, Select, SelectItem, useDisclosure } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import z from 'zod';

export const lugarVenta = [
    { key: "botica", label: "Botica" },
    { key: "restaurante", label: "Restaurante" },
    { key: "bar", label: "Bar" },
    { key: "lavanderia", label: "Lavanderia" },
    { key: "market", label: "Market" },
];

const ModalFormNewProduct = ({ isOpen, onOpenChange }: { isOpen: boolean, onOpenChange: (open: boolean) => void }) => {
    const [image, setImage] = useState<string | null>(null);

    const form = useForm<z.input<typeof crearProductoSchema>>({
        resolver: zodResolver(crearProductoSchema),
        defaultValues: {
            id: '',
            lugarVenta: undefined,
            nombre: '',
            precioCompra: 0,
            precioVenta: 0,
            stock: 0,
            activo: true,
            proveedorId: '',
            categoriaId: '',
            imagen: undefined,
        }
    });
    return (
        <>
            <Modal isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Crear producto</ModalHeader>
                            <ModalBody>
                                <Input
                                    endContent={
                                        <GifIcon className="size-6 text-2xl text-default-400 pointer-events-none shrink-0" />
                                    }
                                    label="Nombre"
                                    placeholder="P.e: Coca cola"
                                    variant="bordered"
                                />
                                <NumberInput
                                    isRequired
                                    name='precioCompra'
                                    className="w-full"
                                    defaultValue={1024}
                                    label="Precio compra"
                                    placeholder="Ingrese el precio de compra"
                                    isClearable
                                />
                                <NumberInput
                                    isRequired
                                    name='precioVenta'
                                    className="w-full"
                                    defaultValue={1024}
                                    label="Precio venta"
                                    placeholder="Ingrese el precio de venta"
                                    isClearable
                                />
                                <NumberInput
                                    isRequired
                                    name='stock'
                                    className="w-full"
                                    defaultValue={1024}
                                    label="Stock"
                                    placeholder="Ingrese el stock"
                                    isClearable
                                />

                                <Select
                                    isRequired
                                    className="w-full"
                                    label="Lugar de venta"
                                    placeholder="Seleccione el lugar de venta"
                                >
                                    {/* <SelectItem key="" value="" isReadOnly>Seleccione el lugar de venta</SelectItem> */}
                                    {lugarVenta.map((place) => (
                                        <SelectItem key={place.key}>{place.label}</SelectItem>
                                    ))}
                                </Select>
                                {/* <Select
                                    isRequired
                                    className="w-full"
                                    label="Proveedor"
                                    placeholder="Seleccione el proveedor"
                                >
                                    {proveedores.map((proveedor) => (
                                        <SelectItem key={proveedor.id}>{proveedor.nombre}</SelectItem>
                                    ))}
                                </Select> */}
                                {/* <Select
                                    isRequired
                                    className="w-full"
                                    label="Categoria"
                                    placeholder="Seleccione la categoria"
                                >
                                    {categoriaProducto.map((categoria) => (
                                        <SelectItem key={categoria.id}>{categoria.nombre}</SelectItem>
                                    ))}
                                </Select> */}

                                <div className="col-span-full">
                                    <label htmlFor="cover-photo" className="block text-sm/6 font-medium text-white">
                                        {/* {editMode ? 'Elige una nueva imagen' : 'Subir imagen'} */}
                                        Elige una nueva imagen
                                    </label>
                                    <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10">
                                        <div className="text-center">
                                            <PhotoIcon aria-hidden="true" className="mx-auto size-12 text-gray-600" />
                                            <div className="mt-4 flex text-sm/6 text-gray-400">
                                                <label
                                                    htmlFor="file-upload"
                                                    className="relative cursor-pointer rounded-md bg-transparent font-semibold text-lime-400 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-500 hover:text-lime-300"
                                                >
                                                    <span>Subir una imagen</span>
                                                    <input
                                                        {...form.register('imagen')}
                                                        id="file-upload"
                                                        name="imagen"
                                                        type="file"
                                                        className="sr-only"
                                                        accept='image/png, image/jpeg, image/gif, image/webp, image/jpg'
                                                        onChange={(e) => {
                                                            const file = e.target.files?.[0];
                                                            if (file) {
                                                                const reader = new FileReader();
                                                                reader.onload = (e) => {
                                                                    const result = e.target?.result;
                                                                    if (result) {
                                                                        setImage(result.toString());
                                                                    }
                                                                };
                                                                reader.readAsDataURL(file);
                                                            }
                                                        }}
                                                    />
                                                </label>
                                                <p className="pl-1">o arrastre y soltar</p>
                                            </div>
                                            <p className="text-xs/5 text-gray-400">PNG, JPG, GIF menor a 2MB</p>
                                        </div>
                                    </div>
                                    {form.formState.errors.imagen && <p className='text-sm/6 text-red-500'>{form.formState.errors.imagen.message}</p>}
                                    <div className='py-10'>
                                        <p className='text-sm/6 font-semibold text-white'>Imagen cargada: </p>
                                        {image && <img
                                            id="cover-photo"
                                            className="mx-auto size-40 rounded-md"
                                            src={image}
                                            alt=""
                                        />}
                                    </div>
                                </div>



                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="flat" onPress={onClose}>
                                    Cancelar
                                </Button>
                                <Button color="primary" onPress={onClose}>
                                    Crear Producto
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );

}

export default ModalFormNewProduct