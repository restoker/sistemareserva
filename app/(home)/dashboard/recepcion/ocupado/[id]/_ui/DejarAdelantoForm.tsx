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
    Spinner,
    Textarea,
} from "@heroui/react";
import {
    BanknotesIcon,
    CurrencyDollarIcon,
    CreditCardIcon,
    DocumentTextIcon,
    ChatBubbleBottomCenterTextIcon,
} from "@heroicons/react/24/outline";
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
        <form onSubmit={form.handleSubmit(onSubmit)}>
            {isExecuting && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 bg-zinc-950/80 backdrop-blur-md">
                    <div className="w-16 h-16 rounded-2xl bg-lime-500/10 border border-lime-500/30 flex items-center justify-center">
                        <Spinner size="lg" color="success" />
                    </div>
                    <p className="text-lime-400 font-bold text-sm tracking-wide">
                        Registrando adelanto...
                    </p>
                </div>
            )}

            <Modal
                isDismissable={false}
                backdrop="blur"
                isOpen={isOpen}
                placement="top-center"
                onOpenChange={onOpenChange}
                classNames={{
                    base: 'bg-zinc-950 border border-zinc-800 shadow-2xl rounded-3xl overflow-hidden',
                    header: 'border-b border-zinc-800/80 px-6 py-4',
                    body: 'px-6 py-5',
                    footer: 'border-t border-zinc-800/80 px-6 py-4',
                }}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                    <BanknotesIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold bg-linear-to-r from-lime-200 via-emerald-100 to-teal-200 bg-clip-text text-transparent">
                                        Registrar Adelanto
                                    </h2>
                                    <p className="text-xs text-zinc-400 font-normal">
                                        Ingrese el abono parcial para la cuenta de la habitación.
                                    </p>
                                </div>
                            </ModalHeader>

                            <ModalBody className="flex flex-col gap-4">
                                {/* Debt Summary Card */}
                                <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between">
                                    <div className="flex flex-col gap-0.5">
                                        <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider">
                                            Deuda Actual Pendiente
                                        </span>
                                        <span className="text-xs text-zinc-400">
                                            Pago restante del hospedaje
                                        </span>
                                    </div>
                                    <span className="text-xl font-extrabold text-rose-400 font-mono">
                                        {formatPrice(deudaPendiente)}
                                    </span>
                                </div>

                                <div className="flex flex-col gap-3.5 mt-1">
                                    {/* Monto Input */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <CurrencyDollarIcon className="w-4 h-4 text-lime-400" />
                                            Monto del Adelanto <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="monto"
                                            render={({ field: { onChange, value } }) => (
                                                <NumberInput
                                                    name="monto"
                                                    value={value}
                                                    onValueChange={onChange}
                                                    placeholder="0.00"
                                                    variant="bordered"
                                                    size="sm"
                                                    isClearable
                                                    classNames={{
                                                        inputWrapper:
                                                            'border-zinc-700/80 focus-within:!border-lime-500 rounded-xl text-zinc-100',
                                                        input: 'text-zinc-100 font-medium text-sm',
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.monto && (
                                            <p className="text-rose-400 text-xs font-medium mt-0.5">
                                                {form.formState.errors.monto.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tipo de Pago Select */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <CreditCardIcon className="w-4 h-4 text-lime-400" />
                                            Medio de Pago <span className="text-rose-400">*</span>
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
                                                            'bg-zinc-900 border-zinc-700/80 focus-within:!border-lime-500 rounded-xl text-white',
                                                        value: '!text-white text-xs font-medium group-data-[has-value=true]:!text-white',
                                                        popoverContent: 'bg-zinc-900 border border-zinc-800 text-white',
                                                    }}
                                                >
                                                    {tiposNormalized.map((pago) => (
                                                        <SelectItem key={pago.id} textValue={pago.nombre} className="text-white">
                                                            {pago.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoPagoId && (
                                            <p className="text-rose-400 text-xs font-medium mt-0.5">
                                                {form.formState.errors.tipoPagoId.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tipo de Comprobante Select */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <DocumentTextIcon className="w-4 h-4 text-lime-400" />
                                            Tipo de Comprobante <span className="text-rose-400">*</span>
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
                                                            'bg-zinc-900 border-zinc-700/80 focus-within:!border-lime-500 rounded-xl text-white',
                                                        value: '!text-white text-xs font-medium group-data-[has-value=true]:!text-white',
                                                        popoverContent: 'bg-zinc-900 border border-zinc-800 text-white',
                                                    }}
                                                >
                                                    {tipoComprobantes.map((comprobante) => (
                                                        <SelectItem key={comprobante.id} textValue={comprobante.nombre} className="text-white">
                                                            {comprobante.nombre}
                                                        </SelectItem>
                                                    ))}
                                                </Select>
                                            )}
                                        />
                                        {form.formState.errors.tipoComprobanteId && (
                                            <p className="text-rose-400 text-xs font-medium mt-0.5">
                                                {form.formState.errors.tipoComprobanteId.message}
                                            </p>
                                        )}
                                    </div>

                                    {/* Descripción Textarea */}
                                    <div className="flex flex-col gap-1">
                                        <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                                            <ChatBubbleBottomCenterTextIcon className="w-4 h-4 text-lime-400" />
                                            Observaciones (Opcional)
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="descripcion"
                                            render={({ field: { onChange, value } }) => (
                                                <Textarea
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
                                                            'bg-zinc-900 border-zinc-700/80 focus-within:!border-lime-500 rounded-xl text-zinc-100',
                                                        input: 'text-zinc-100 text-xs',
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="text-rose-400 text-xs font-medium mt-0.5">
                                                {form.formState.errors.descripcion.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </ModalBody>

                            <ModalFooter>
                                <Button
                                    variant="flat"
                                    color="danger"
                                    className="rounded-xl font-medium text-xs"
                                    onPress={() => {
                                        form.reset();
                                        onClose();
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    color="success"
                                    isDisabled={isExecuting}
                                    className="rounded-xl font-semibold text-xs shadow-lg shadow-lime-500/20 bg-lime-500 text-zinc-950 hover:bg-lime-400"
                                >
                                    Registrar Adelanto
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </form>
    );
};

export default DejarAdelantoForm;
