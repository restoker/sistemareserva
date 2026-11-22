'use client';

import { adelantoRoomAction } from "@/server/actions/room-ocuped/adelanto-room-action";
import { useAction } from "next-safe-action/hooks";
import { Controller, useForm } from "react-hook-form";
import z from "zod";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    addToast,
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    NumberInput,
    Select,
    SelectItem,
    Textarea,
} from "@heroui/react";
import { Hospedaje, TipoComprobante, TipoPago } from "@/interfaces";
import formatPrice from "@/lib/format-price";

interface IProps {
    isOpen: boolean;
    onOpen: () => void;
    onOpenChange: () => void;
    hospedaje: Hospedaje;
    tiposPago: TipoPago[];
    tipoComprobantes: TipoComprobante[];
}

const DejarAdelantoForm = ({
    isOpen,
    onOpen,
    onOpenChange,
    hospedaje,
    tiposPago,
    tipoComprobantes,
}: IProps) => {
    const tiposNormalized = tiposPago.filter(
        (pago) => pago.nombre !== 'Falta pagar'
    );

    const form = useForm<z.infer<typeof adelantoFormSchema>>({
        mode: 'onSubmit',
        resolver: zodResolver(adelantoFormSchema),
        defaultValues: {
            id: hospedaje.id,
            monto: 0,
            descripcion: '',
            tipoPagoId: '',
            tipoComprobanteId: '',
        },
    });

    const { execute, status } = useAction(adelantoRoomAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Adelanto Registrado",
                        description: data.msg,
                        color: "success",
                    });
                    form.reset();
                    onOpenChange();
                } else {
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: "Error de servidor",
                description: "No se pudo registrar el adelanto. Intente nuevamente.",
                color: "danger",
            });
        },
    });

    const deudaPendiente = hospedaje.pago - (hospedaje.adelanto || 0);

    const onSubmit = (data: z.infer<typeof adelantoFormSchema>) => {
        if (!hospedaje.id) return;
        if (deudaPendiente < data.monto) {
            addToast({
                title: "Monto Excedido",
                description: "No se puede registrar un adelanto mayor a la deuda pendiente.",
                color: "warning",
            });
            return;
        }
        execute(data);
    };

    const isExecuting = status === 'executing';

    return (
        <>
            {isExecuting && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-white/75">
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                    <p className="text-zinc-900 font-medium text-sm">
                        Registrando adelanto...
                    </p>
                </div>
            )}

            <Modal
                isDismissable={false}
                isOpen={isOpen}
                placement="top-center"
                onOpenChange={onOpenChange}
                classNames={{
                    backdrop: 'bg-zinc-950/40',
                    base: 'bg-white border border-zinc-200 text-zinc-950 shadow-xl rounded-lg overflow-hidden', // taste-skill-ignore
                    header: 'border-b border-zinc-200 px-6 py-4 bg-white',
                    body: 'px-6 py-5 bg-white',
                    footer: 'border-t border-zinc-200 px-6 py-4 bg-zinc-50/70',
                    closeButton: 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950 rounded-md top-4 right-4',
                }}
            >
                <ModalContent>
                    {(onClose) => (
                        <form onSubmit={form.handleSubmit(onSubmit)} className="light-form">
                            <ModalHeader className="flex flex-col gap-0.5">
                                <h2 className="text-lg font-semibold text-zinc-950 tracking-tight">
                                    Registrar adelanto
                                </h2>
                                <p className="text-xs text-zinc-600 font-normal">
                                    Ingresa el abono parcial para la cuenta de la habitación.
                                </p>
                            </ModalHeader>

                            <ModalBody className="flex flex-col gap-4">
                                {/* Debt Summary Strip */}
                                <div className="bg-zinc-50 border border-zinc-200 rounded-md p-3.5 flex items-center justify-between gap-3">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Deuda actual pendiente
                                        </span>
                                        <span className="text-xs text-zinc-600">
                                            Saldo restante del hospedaje
                                        </span>
                                    </div>
                                    <span
                                        className={`text-lg font-semibold tabular-nums ${
                                            deudaPendiente > 0 ? 'text-rose-800' : 'text-emerald-800'
                                        }`}
                                    >
                                        {formatPrice(Math.max(0, deudaPendiente))}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-4">
                                    {/* Monto Input */}
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="adelanto-monto" className="text-sm font-medium text-zinc-800">
                                            Monto del adelanto <span className="text-rose-700">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="monto"
                                            render={({ field: { onChange, value } }) => (
                                                <NumberInput
                                                    id="adelanto-monto"
                                                    name="monto"
                                                    value={value}
                                                    onValueChange={onChange}
                                                    placeholder="0.00"
                                                    variant="bordered"
                                                    size="sm"
                                                    isClearable
                                                    classNames={{
                                                        inputWrapper:
                                                            'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md h-10 min-h-10 shadow-none',
                                                        input: 'text-zinc-950 font-medium text-sm tabular-nums',
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.monto && (
                                            <p className="text-rose-700 text-xs">
                                                {form.formState.errors.monto.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tipo de Pago Select */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-zinc-800">
                                            Medio de pago <span className="text-rose-700">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="tipoPagoId"
                                            render={({ field: { onChange, value } }) => (
                                                <Select
                                                    aria-label="Medio de pago"
                                                    name="tipoPagoId"
                                                    className="w-full"
                                                    placeholder="Seleccione el medio de pago"
                                                    selectedKeys={value ? [value] : []}
                                                    onChange={onChange}
                                                    variant="bordered"
                                                    size="sm"
                                                    classNames={{
                                                        trigger:
                                                            'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md h-10 min-h-10 text-zinc-950 shadow-none',
                                                        value: '!text-zinc-950 text-sm group-data-[has-value=false]:!text-zinc-500',
                                                        popoverContent: 'bg-white border border-zinc-200 text-zinc-950 shadow-lg rounded-lg', // taste-skill-ignore
                                                    }}
                                                    listboxProps={{
                                                        itemClasses: {
                                                            base: 'data-[hover=true]:!bg-zinc-100 data-[selected=true]:!bg-zinc-100 text-zinc-900 rounded-md text-sm py-2',
                                                        },
                                                    }}
                                                >
                                                    {tiposNormalized.map((pago) => (
                                                        <SelectItem key={pago.id} textValue={pago.nombre}>
                                                            {pago.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoPagoId && (
                                            <p className="text-rose-700 text-xs">
                                                {form.formState.errors.tipoPagoId.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tipo de Comprobante Select */}
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-zinc-800">
                                            Tipo de comprobante <span className="text-rose-700">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="tipoComprobanteId"
                                            render={({ field: { onChange, value } }) => (
                                                <Select
                                                    aria-label="Tipo de comprobante"
                                                    name="tipoComprobanteId"
                                                    className="w-full"
                                                    placeholder="Seleccione el comprobante"
                                                    selectedKeys={value ? [value] : []}
                                                    onChange={onChange}
                                                    variant="bordered"
                                                    size="sm"
                                                    classNames={{
                                                        trigger:
                                                            'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md h-10 min-h-10 text-zinc-950 shadow-none',
                                                        value: '!text-zinc-950 text-sm group-data-[has-value=false]:!text-zinc-500',
                                                        popoverContent: 'bg-white border border-zinc-200 text-zinc-950 shadow-lg rounded-lg', // taste-skill-ignore
                                                    }}
                                                    listboxProps={{
                                                        itemClasses: {
                                                            base: 'data-[hover=true]:!bg-zinc-100 data-[selected=true]:!bg-zinc-100 text-zinc-900 rounded-md text-sm py-2',
                                                        },
                                                    }}
                                                >
                                                    {tipoComprobantes.map((comprobante) => (
                                                        <SelectItem key={comprobante.id} textValue={comprobante.nombre}>
                                                            {comprobante.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoComprobanteId && (
                                            <p className="text-rose-700 text-xs">
                                                {form.formState.errors.tipoComprobanteId.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Descripción Textarea */}
                                    <div className="flex flex-col gap-1.5">
                                        <label htmlFor="adelanto-descripcion" className="text-sm font-medium text-zinc-800">
                                            Observaciones (opcional)
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="descripcion"
                                            render={({ field: { onChange, value } }) => (
                                                <Textarea
                                                    id="adelanto-descripcion"
                                                    variant="bordered"
                                                    name="descripcion"
                                                    className="w-full"
                                                    placeholder="Notas o detalles adicionales del adelanto..."
                                                    value={value || ''}
                                                    onChange={onChange}
                                                    minRows={2}
                                                    size="sm"
                                                    classNames={{
                                                        inputWrapper:
                                                            'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md shadow-none',
                                                        input: 'text-zinc-950 placeholder:text-zinc-500 text-sm',
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="text-rose-700 text-xs">
                                                {form.formState.errors.descripcion.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </ModalBody>

                            <ModalFooter>
                                <Button
                                    type="button"
                                    variant="bordered"
                                    className="h-9 rounded-md border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 font-medium text-sm"
                                    onPress={() => {
                                        form.reset();
                                        onClose();
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    isDisabled={isExecuting}
                                    className="h-9 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm"
                                >
                                    Registrar adelanto
                                </Button>
                            </ModalFooter>
                        </form>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
};

export default DejarAdelantoForm;
