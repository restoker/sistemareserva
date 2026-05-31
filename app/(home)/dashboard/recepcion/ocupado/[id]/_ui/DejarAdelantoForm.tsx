'use client';

import { adelantoRoomAction } from "@/server/actions/room-ocuped/adelanto-room-action";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { addToast, Button, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, NumberInput, Select, SelectItem, Textarea } from "@heroui/react";
import { CurrencyDollarIcon } from "@heroicons/react/24/outline";
// import { useParams } from "next/navigation";
import { Hospedaje, TipoComprobante, TipoPago } from "@/interfaces";
// import { crearIngresoSchema } from "@/types/crear-ingreso-schema";

interface IProps {
    isOpen: boolean;
    onOpen: () => void;
    onOpenChange: () => void;
    hospedaje: Hospedaje;
    tiposPago: TipoPago[];
    tipoComprobantes: TipoComprobante[];
}

const DejarAdelantoForm = ({ isOpen, onOpen, onOpenChange, hospedaje, tiposPago, tipoComprobantes }: IProps) => {
    // const { isOpen, onOpen, onOpenChange } = useDisclosure();
    // const { id } = useParams<{ id: string }>();
    // const [loading, setLoading] = useState(false);
    const tiposNormalized = tiposPago.filter(pago => pago.nombre !== 'Falta pagar');

    const form = useForm<z.infer<typeof adelantoFormSchema>>({
        mode: 'onSubmit',
        resolver: zodResolver(adelantoFormSchema),
        defaultValues: {
            id: hospedaje.id,
            monto: 0,
            descripcion: '',
            tipoPagoId: '',
            tipoComprobanteId: '',
        }
    });

    const { execute, status } = useAction(adelantoRoomAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    // TODO: mostrar mensaje de exito
                    addToast({
                        title: "Adelanto registrado",
                        description: data.msg,
                        color: "success",
                    });
                    form.reset();
                    onOpenChange();
                } else {
                    // TODO: mostrar mensaje de error
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: (error) => {
            addToast({
                title: "Error",
                description: "No se pudo registrar el adelanto",
                color: "danger",
            });
        },
    })

    const onSubmit = (data: z.infer<typeof adelantoFormSchema>) => {
        // console.log(data);
        if (!hospedaje.id) return;
        if ((hospedaje.pago - hospedaje.adelanto!) < data.monto) {
            addToast({
                title: "Error",
                description: "No se puede registrar un adelanto mayor al pago restante",
                color: "warning",
            });
            return;
        }
        execute(data);
    }

    // console.log(hospedaje);

    return (
        <form>
            {status === 'executing' ? <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div> : null}
            <Modal isDismissable={false} backdrop="blur" isOpen={isOpen} placement="top-center" onOpenChange={onOpenChange}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">Ingrese el adelanto</ModalHeader>
                            <ModalBody>
                                <div className="flex gap-2">
                                    <label htmlFor="pago">Deuda actual:</label>
                                    {' '}
                                    <input className="font-bold text-lg text-red-400" disabled readOnly id="pago" type="text" value={`${hospedaje.pago - (hospedaje.adelanto!)}`} />
                                </div>
                                <div className="space-y-3">
                                    <div>
                                        <Controller
                                            control={form.control}
                                            name="monto"
                                            render={({ field: { onChange, value } }) => (
                                                <NumberInput
                                                    name="monto"
                                                    value={value}
                                                    onValueChange={onChange}
                                                    endContent={
                                                        <CurrencyDollarIcon className="text-2xl text-default-400 pointer-events-none shrink-0 size-6" />
                                                    }
                                                    label="Adelanto"
                                                    placeholder="Ingrese el adelanto"
                                                    variant="bordered"
                                                    isDisabled={false}
                                                    isClearable
                                                />
                                            )}
                                        />
                                        {form.formState.errors.monto && (
                                            <p className="text-red-500 text-sm">{form.formState.errors.monto.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Controller
                                            control={form.control}
                                            name="tipoPagoId"
                                            render={({ field: { onChange, value } }) => (
                                                <Select
                                                    classNames={{
                                                        label: '!text-zinc-500'
                                                    }}
                                                    aria-label="Tipo de pago"
                                                    name="tipoPagoId"
                                                    className="w-full"
                                                    label="Tipo de pago"
                                                    value={value}
                                                    onChange={onChange}
                                                    // disabledKeys={["7d8b60ff-c651-4cec-8ebf-6615155e98f9"]}
                                                    variant="bordered"
                                                >
                                                    {tiposNormalized.map((pago) => (
                                                        <SelectItem key={pago.id}>{pago.nombre}</SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoPagoId && (
                                            <p className="text-red-500 text-sm">{form.formState.errors.tipoPagoId.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Controller
                                            control={form.control}
                                            name="tipoComprobanteId"
                                            render={({ field: { onChange, value } }) => (
                                                <Select
                                                    classNames={{
                                                        label: '!text-zinc-500'
                                                    }}
                                                    aria-label="Tipo de comprobante"
                                                    name="tipoComprobanteId"
                                                    className="w-full"
                                                    label="Tipo de comprobante"
                                                    value={value}
                                                    onChange={onChange}
                                                    // disabledKeys={["7d8b60ff-c651-4cec-8ebf-6615155e98f9"]}
                                                    variant="bordered"
                                                >
                                                    {tipoComprobantes.map((comprobante) => (
                                                        <SelectItem key={comprobante.id}>{comprobante.nombre}</SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoPagoId && (
                                            <p className="text-red-500 text-sm">{form.formState.errors.tipoPagoId.message}</p>
                                        )}
                                    </div>

                                    <div>
                                        <Controller
                                            control={form.control}
                                            name="descripcion"
                                            render={({ field: { onChange, value } }) => (
                                                <Textarea
                                                    variant="bordered"
                                                    name="descripcion"
                                                    className="w-full"
                                                    label="Descripción"
                                                    placeholder="Ingrese la descripción"
                                                    value={value}
                                                    onChange={onChange}
                                                    isClearable
                                                />
                                            )}
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="text-red-500 text-sm">{form.formState.errors.descripcion.message}</p>
                                        )}
                                    </div>

                                </div>
                            </ModalBody>
                            <ModalFooter>
                                <Button color="danger" variant="solid" onPress={onClose}>
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    color="success"
                                    onPress={() => {
                                        form.handleSubmit(onSubmit)();
                                    }}
                                >
                                    Agregar adelanto
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </form>
    )
}

export default DejarAdelantoForm 