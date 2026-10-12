'use client';

import { useCallback, useMemo, useState } from 'react'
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
import { parseAbsoluteToLocal } from '@internationalized/date';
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
    reserva: Reserva;
    tiposComprobantesPagos: TipoComprobante[];
}

const FormAlojamiento = ({ roomData, tiposPago, reservas, tiposDocumento, paises, reserva, tiposComprobantesPagos }: FormAlojamientoProps) => {
    const [[page, direction], setPage] = useState([0, 0]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const paginate = useCallback((newDirection: number) => {
        setPage((prev) => {
            const nextPage = prev[0] + newDirection;
            if (nextPage < 0 || nextPage > 3) return prev;
            return [nextPage, newDirection];
        });
    }, []);

    const onChangePage = useCallback((newPage: number) => {
        setPage((prev) => {
            if (newPage < 0 || newPage > 3) return prev;
            const currentPage = prev[0];
            return [newPage, newPage > currentPage ? 1 : -1];
        });
    }, []);

    const onBack = useCallback(() => {
        paginate(-1);
    }, [paginate]);

    const onNext = useCallback(() => {
        paginate(1);
    }, [paginate]);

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
    });

    const form = useForm<z.infer<typeof hospedajeSchema>>({
        mode: 'onChange',
        resolver: zodResolver(hospedajeSchema),
        defaultValues: {
            huespedes: [],
            fechaEntrada: '',
            fechaSalida: '',
            duracion: reserva.duracion as number,
            precioHabitacion: reserva.precioAcordado!,
            habitacionId: roomData.id,
            numHuespedes: 0,
            total: reserva.pago,
            tipoPagoId: reserva.tipoPagoId,
            dataRange: {
                start: parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString()),
                end: parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()),
            },
            adelanto: reserva.adelanto as number,
            incluyeTraslado: false,
            precioTraslado: 0,
            tipoPagoTraslado: '',
            observacionesTraslado: '',
            tipoComprobantePagoId: '',
            incluyeRuc: false,
            ruc: '',
            razonSocial: '',
            direccionFiscal: '',
        },
    });

    const content = useMemo(() => {
        let component = <SignUpForm
            roomData={roomData}
            tiposPago={tiposPago}
            reservas={reservas}
            reserva={reserva}
        />;

        switch (page) {
            case 1:
                component = <CompanyInformationForm roomId={roomData.id} paises={paises} tiposDocumento={tiposDocumento} setLoading={setLoading} />;
                break;
            case 2:
                component = <RucForm />;
                break;
            case 3:
                component = <ReviewAndPaymentForm reserva={reserva} tiposPago={tiposPago} tiposComprobantesPagos={tiposComprobantesPagos} />;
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
    }, [direction, page, paises, roomData, reservas, tiposDocumento, tiposPago, reserva, tiposComprobantesPagos]);

    const onSubmit: SubmitHandler<z.infer<typeof hospedajeSchema>> = (data: z.infer<typeof hospedajeSchema>) => {
        const copiaData = { ...data };
        const { dataRange: { start, end }, horaTraslado } = copiaData;
        const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(start.hour), Number(start.minute), 0);
        const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month) - 1, Number(end.day), Number(end.hour), Number(end.minute), 0);
        if (copiaData.incluyeTraslado) {
            const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(horaTraslado?.hour), Number(horaTraslado?.minute), 0);
            data.horaTrasladoNormlz = fechaRecojoNormalized;
        }
        data.fromReserva = true;
        data.reservaId = reserva.id as string;
        data.fechaEntradaNormlz = fechaEntradaNormalized;
        data.fechaSalidaNormlz = fechaSalidaNormalized;
        execute(data);
    };

    const precioHabitacion = Number(form.watch('precioHabitacion') || 0);
    const numHuespedes = Number(form.watch('numHuespedes') || 0);
    const tipoPagoId = form.watch('tipoPagoId');
    const dataRange = form.watch('dataRange');
    const incluyeRuc = form.watch('incluyeRuc');
    const rucValue = form.watch('ruc');
    const razonSocialValue = form.watch('razonSocial');

    const isStep0Valid =
        precioHabitacion > 0 &&
        numHuespedes > 0 &&
        Boolean(tipoPagoId && tipoPagoId.trim() !== '') &&
        Boolean(dataRange && dataRange.start && dataRange.end);

    const isStep1Valid = isStep0Valid && (form.watch('huespedes')?.length || 0) === numHuespedes;
    const isStep2Valid = isStep1Valid && (
        !incluyeRuc || (
            Boolean(rucValue && rucValue.trim().length === 11) &&
            Boolean(razonSocialValue && razonSocialValue.trim().length > 0)
        )
    );

    const isNextDisabled = page === 0 ? !isStep0Valid : page === 1 ? !isStep1Valid : page === 2 ? !isStep2Valid : false;

    return (
        <>
            {loading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>}
            <FormProvider {...form}>
                <MultiStepSidebar
                    currentPage={page}
                    onBack={onBack}
                    onChangePage={onChangePage}
                    onNext={onNext}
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
                        className="relative flex h-fit w-full flex-col pt-6 text-center lg:h-full lg:justify-center lg:pt-0"
                    >
                        {content}
                        {page === 3 ? (
                            <button
                                type='submit'
                                className='w-full bg-lime-400 cursor-pointer py-2 px-3 rounded-2xl text-black font-bold mt-8'
                            >
                                Crear Alojamiento
                            </button>
                        ) : (
                            <MultistepNavigationButtons
                                backButtonProps={{ isDisabled: page === 0 }}
                                className="hidden justify-start lg:flex mt-8"
                                nextButtonProps={{
                                    isDisabled: isNextDisabled || status === 'executing' || loading,
                                    disabled: isNextDisabled || status === 'executing' || loading,
                                    children: page === 0 ? "Continuar a Huéspedes" : page === 1 ? "Continuar a Facturación" : page === 2 ? "Continuar a Pago" : "Finalizar",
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

export default FormAlojamiento;