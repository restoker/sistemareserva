'use client';

import { useCallback, useEffect, useMemo, useState } from 'react'
import SignUpForm from './signup-form';
import CompanyInformationForm from './company-information-form';
import ReviewAndPaymentForm from './review-and-payment-form';
import { domAnimation, LazyMotion, m } from "framer-motion";
import MultiStepSidebar from './multistep-sidebar';
import MultistepNavigationButtons from './multistep-navigation-buttons';
import { Habitacion, Pais, Reserva, TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { FormProvider, SubmitHandler, useForm } from 'react-hook-form';
import z from 'zod';
import { hospedajeSchema } from '@/types/hospedaje-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { crearHospedajeAction } from '@/server/actions/hospedaje/crear-hospedaje-action';
import { useRouter } from 'next/navigation';
import RucForm from './RucForm';

const variants = {
    enter: (direction: number) => ({
        y: direction > 0 ? 30 : -30,
        opacity: 0,
    }),
    center: {
        zIndex: 1,
        y: 0,
        opacity: 1,
    },
    exit: (direction: number) => ({
        zIndex: 0,
        y: direction < 0 ? 30 : -30,
        opacity: 0,
    }),
};

interface FormAlojamientoProps {
    roomData: Habitacion;
    tiposPago: TipoPago[];
    reservas: Reserva[];
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    tiposComprobantesPagos: TipoComprobante[];
}

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

const FormAlojamiento = ({ roomData, tiposPago, reservas, tiposDocumento, paises, tiposComprobantesPagos }: FormAlojamientoProps) => {
    const [[page, direction], setPage] = useState([0, 0]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const { execute, status } = useAction(crearHospedajeAction, {
        onExecute: ({ input }) => {
            setLoading(true);
        },
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: 'El hospedaje se creó correctamente',
                        color: 'success',
                    });
                    router.push('/dashboard/recepcion');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al crear el hospedaje',
                color: 'danger',
            });
        },
        onSettled: () => {
            setLoading(false);
        }
    })

    const form = useForm<z.infer<typeof hospedajeSchema>>({
        mode: 'onChange',
        resolver: zodResolver(hospedajeSchema),
        defaultValues: {
            huespedes: [],
            fechaEntrada: '',
            fechaSalida: '',
            precioHabitacion: roomData.precio,
            habitacionId: roomData.id,
            numHuespedes: 0,
            total: roomData.precio,
            tipoPagoId: '',
            dataRange: {
                start: now('America/Lima'),
                end: now('America/Lima').add({ minutes: 1 }),
            },
            adelanto: 0,
            incluyeTraslado: false,
            precioTraslado: 0,
            tipoPagoTraslado: '',
            observacionesTraslado: '',
            tipoComprobantePagoId: '',
            incluyeRuc: false,
            ruc: '',
            razonSocial: '',
            direccionFiscal: '',
            // documentoAdjunto: undefined,
        },
    });

    const precioHabitacion = Number(form.watch('precioHabitacion') || 0);
    const numHuespedes = Number(form.watch('numHuespedes') || 0);
    const tipoPagoId = form.watch('tipoPagoId');
    const dataRange = form.watch('dataRange');
    const incluyeRuc = form.watch('incluyeRuc');
    const rucValue = form.watch('ruc');
    const razonSocialValue = form.watch('razonSocial');
    const adelanto = Number(form.watch('adelanto') ?? 0);
    const incluyeTraslado = Boolean(form.watch('incluyeTraslado'));
    const tipoPagoTraslado = form.watch('tipoPagoTraslado');

    const selectedTipoPago = useMemo(
        () => tiposPago.find((tipo) => tipo.id === tipoPagoId),
        [tiposPago, tipoPagoId]
    );
    const isHospedajeFaltaPagar = isFaltaPagarNombre(selectedTipoPago?.nombre);

    const selectedTipoPagoTraslado = useMemo(
        () => tiposPago.find((tipo) => tipo.id === tipoPagoTraslado),
        [tiposPago, tipoPagoTraslado]
    );
    const isTrasladoPagado = Boolean(
        incluyeTraslado &&
        selectedTipoPagoTraslado &&
        !isFaltaPagarNombre(selectedTipoPagoTraslado.nombre)
    );

    const skipRucStep = isHospedajeFaltaPagar;
    const requiereComprobante = !isHospedajeFaltaPagar || isTrasladoPagado;

    const activeSteps = useMemo(
        () => (skipRucStep ? [0, 1, 3] : [0, 1, 2, 3]),
        [skipRucStep]
    );

    useEffect(() => {
        if (isHospedajeFaltaPagar) {
            form.setValue('adelanto', 0);
            form.setValue('incluyeRuc', false);
            form.setValue('ruc', '');
            form.setValue('razonSocial', '');
            form.setValue('direccionFiscal', '');
            if (page === 2) {
                setPage([3, 1]);
            }
        }
    }, [isHospedajeFaltaPagar, form, page]);

    useEffect(() => {
        if (!requiereComprobante) {
            form.setValue('tipoComprobantePagoId', '', { shouldValidate: true });
            form.clearErrors('tipoComprobantePagoId');
        }
    }, [requiereComprobante, form]);

    const paginate = useCallback((newDirection: number) => {
        setPage((prev) => {
            const currentIdx = activeSteps.indexOf(prev[0]);
            if (currentIdx === -1) return prev;
            const nextIdx = currentIdx + newDirection;
            if (nextIdx < 0 || nextIdx >= activeSteps.length) return prev;
            return [activeSteps[nextIdx], newDirection];
        });
    }, [activeSteps]);

    const onChangePage = useCallback((newPage: number) => {
        setPage((prev) => {
            if (!activeSteps.includes(newPage)) return prev;
            const currentPage = prev[0];
            return [newPage, newPage > currentPage ? 1 : -1];
        });
    }, [activeSteps]);

    const onBack = useCallback(() => {
        paginate(-1);
    }, [paginate]);

    const onNext = useCallback(() => {
        paginate(1);
    }, [paginate]);

    const content = useMemo(() => {
        let component = <SignUpForm
            roomData={roomData}
            tiposPago={tiposPago}
            reservas={reservas}
        />;

        switch (page) {
            case 1:
                component = <CompanyInformationForm roomId={roomData.id} paises={paises} tiposDocumento={tiposDocumento} setLoading={setLoading} />;
                break;
            case 2:
                component = <RucForm />;
                break;
            case 3:
                component = <ReviewAndPaymentForm tiposPago={tiposPago} tiposComprobantesPagos={tiposComprobantesPagos} />;
                break;
        }

        return (
            <LazyMotion features={domAnimation}>
                <m.div
                    key={page}
                    animate="center"
                    className="col-span-12"
                    custom={direction}
                    exit="exit"
                    initial="exit"
                    transition={{
                        y: {
                            ease: "backOut",
                            duration: 0.35,
                        },
                        opacity: { duration: 0.4 },
                    }}
                    variants={variants}
                >
                    {component}
                </m.div>
            </LazyMotion>
        );
    }, [direction, page, paises, roomData, reservas, tiposDocumento, tiposPago, tiposComprobantesPagos]);

    const onSubmit: SubmitHandler<z.infer<typeof hospedajeSchema>> = (data: z.infer<typeof hospedajeSchema>) => {
        if (requiereComprobante && !data.tipoComprobantePagoId) {
            form.setError('tipoComprobantePagoId', {
                type: 'manual',
                message: 'El tipo de comprobante de pago es requerido',
            });
            addToast({
                title: 'Atención',
                description: 'Debe seleccionar un tipo de comprobante de pago',
                color: 'warning',
            });
            return;
        }

        if (data.incluyeTraslado) {
            if (!data.tipoPagoTraslado) {
                addToast({
                    title: 'Atención',
                    description: 'Debe seleccionar el tipo de pago del traslado',
                    color: 'warning',
                });
                return;
            }
            if (!data.horaTraslado) {
                form.setError('horaTraslado', {
                    type: 'manual',
                    message: 'La hora de traslado es requerida',
                });
                addToast({
                    title: 'Atención',
                    description: 'Debe ingresar la hora programada del traslado',
                    color: 'warning',
                });
                return;
            }
        }

        const copiaData = { ...data };
        const { dataRange: { start, end }, horaTraslado } = copiaData;
        const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(start.hour), Number(start.minute), 0);
        const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month) - 1, Number(end.day), Number(end.hour), Number(end.minute), 0);
        if (copiaData.incluyeTraslado && horaTraslado) {
            const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(horaTraslado.hour), Number(horaTraslado.minute), 0);
            data.horaTrasladoNormlz = fechaRecojoNormalized;
        }
        if (!requiereComprobante) {
            data.tipoComprobantePagoId = '';
        }
        if (isHospedajeFaltaPagar) {
            data.adelanto = 0;
            data.incluyeRuc = false;
            data.ruc = '';
            data.razonSocial = '';
            data.direccionFiscal = '';
        }
        data.fechaEntradaNormlz = fechaEntradaNormalized;
        data.fechaSalidaNormlz = fechaSalidaNormalized;
        execute(data);
    };

    const isStep0Valid =
        precioHabitacion > 0 &&
        numHuespedes > 0 &&
        adelanto >= 0 &&
        Boolean(tipoPagoId && tipoPagoId.trim() !== '') &&
        Boolean(dataRange && dataRange.start && dataRange.end);

    const isStep1Valid = isStep0Valid && (form.watch('huespedes')?.length || 0) === numHuespedes;
    const isStep2Valid = isStep1Valid && (
        skipRucStep ||
        !incluyeRuc || (
            Boolean(rucValue && rucValue.trim().length === 11) &&
            Boolean(razonSocialValue && razonSocialValue.trim().length > 0)
        )
    );

    const isNextDisabled = page === 0 ? !isStep0Valid : page === 1 ? !isStep1Valid : page === 2 ? !isStep2Valid : false;

    return (
        <>
            {loading && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 transition-opacity"
                >
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                    <p className="mt-3 text-xs font-medium text-zinc-700">
                        Procesando alojamiento...
                    </p>
                </div>
            )}
            <FormProvider {...form}>
                <MultiStepSidebar
                    currentPage={page}
                    onBack={onBack}
                    onChangePage={onChangePage}
                    onNext={onNext}
                    skipRucStep={skipRucStep}
                >
                    <form
                        onSubmit={(e) => {
                            if (page !== 3) {
                                e.preventDefault();
                                e.stopPropagation();
                                return;
                            }
                            form.handleSubmit(onSubmit)(e);
                        }}
                        className="relative flex w-full flex-col text-left"
                    >
                        {content}
                        {page === 3 ? (
                            <div className="mt-6 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-zinc-200">
                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="h-10 inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-4 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    {skipRucStep ? 'Volver a huéspedes' : 'Volver a facturación'}
                                </button>
                                <button
                                    type="submit"
                                    disabled={status === 'executing' || loading}
                                    className="h-10 inline-flex items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed px-6 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    {status === 'executing' ? 'Creando alojamiento...' : 'Confirmar y crear alojamiento'}
                                </button>
                            </div>
                        ) : (
                            <MultistepNavigationButtons
                                backButtonProps={{ isDisabled: page === 0 }}
                                className="hidden lg:flex mt-6 pt-4 border-t border-zinc-200 justify-between"
                                nextButtonProps={{
                                    isDisabled: isNextDisabled || status === 'executing' || loading,
                                    disabled: isNextDisabled || status === 'executing' || loading,
                                    children: page === 0
                                        ? "Continuar a huéspedes"
                                        : page === 1
                                            ? (skipRucStep ? "Continuar a confirmación" : "Continuar a facturación")
                                            : page === 2
                                                ? "Continuar a pago"
                                                : "Finalizar",
                                }}
                                onBack={onBack}
                                onNext={() => {
                                    if (page === 0 && !isStep0Valid) return;
                                    if (page === 1 && !isStep1Valid) return;
                                    if (page === 2 && !isStep2Valid) return;
                                    onNext();
                                }}
                            />
                        )}
                    </form>
                </MultiStepSidebar>
            </FormProvider>
        </>
    )
}

export default FormAlojamiento