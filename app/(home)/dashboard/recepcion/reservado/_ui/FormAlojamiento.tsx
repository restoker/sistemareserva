'use client';

import { useCallback, useMemo, useState } from 'react'
import SignUpForm from './signup-form';
import CompanyInformationForm from './company-information-form';
import ReviewAndPaymentForm from './review-and-payment-form';
import { domAnimation, LazyMotion, m } from "framer-motion";
import MultiStepSidebar from './multistep-sidebar';
import MultistepNavigationButtons from './multistep-navigation-buttons';
import { Habitacion, Pais, Recojo, Reserva, TipoDocumento, TipoPago } from '@/interfaces';
import { FormProvider, useForm } from 'react-hook-form';
import z from 'zod';
import { hospedajeSchema } from '@/types/hospedaje-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { parseAbsoluteToLocal } from '@internationalized/date';
import { addToast, Button } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { crearHospedajeAction } from '@/server/actions/hospedaje/crear-hospedaje-action';
import { useRouter } from 'next/navigation';
// import { getInfoDocumento } from '@/server/actions/get-info-reservante';
// pnpm add -D @types/lodash
//  pnpm add @react-stately/utils
// pnpm add lodash   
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

const FormAlojamiento = ({ roomData, tiposPago, reservas, tiposDocumento, paises, reserva }: { roomData: Habitacion, tiposPago: TipoPago[], reservas: Reserva[], tiposDocumento: TipoDocumento[], paises: Pais[], reserva: Reserva }) => {
    const [[page, direction], setPage] = useState([0, 0]);
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    // console.log(reserva);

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
    })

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
        },
    });
    // console.log(form.formState.errors);

    const content = useMemo(() => {
        let component = <SignUpForm
            roomData={roomData}
            tiposPago={tiposPago}
            reservas={reservas}
            reserva={reserva}
        // tiposDocumento={tiposDocumento}/*  */
        />;

        switch (page) {
            case 1:
                component = <CompanyInformationForm paises={paises} tiposDocumento={tiposDocumento} setLoading={setLoading} />;
                break;
            // case 2:
            //     component = <ChooseAddressForm />;
            //     break;
            case 2:
                component = <ReviewAndPaymentForm reserva={reserva} tiposPago={tiposPago} />;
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
    }, [direction, page]);
    // console.log(form.watch('huespedes').length);
    // console.log(form.watch('numHuespedes'));
    const onSubmit = (data: z.infer<typeof hospedajeSchema>) => {
        // console.log(data);
        const copiaData = { ...data };
        const { dataRange: { start, end } } = copiaData;
        const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(start.hour), Number(start.minute), 0);
        const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month) - 1, Number(end.day), Number(end.hour), Number(end.minute), 0);
        if (copiaData.incluyeTraslado) {
            const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(copiaData.horaTraslado?.hour), Number(copiaData.horaTraslado?.minute), 0);
            data.horaTrasladoNormlz = fechaRecojoNormalized;
        }
        data.fromReserva = true;
        data.reservaId = reserva.id as string;
        data.fechaEntradaNormlz = fechaEntradaNormalized;
        data.fechaSalidaNormlz = fechaSalidaNormalized;
        // console.log(data);
        execute(data);
    };

    return (
        <>
            {loading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>}
            <MultiStepSidebar
                currentPage={page}
                onBack={onBack}
                onChangePage={onChangePage}
                onNext={onNext}
            >
                <FormProvider {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="relative flex h-fit w-full flex-col pt-6 text-center lg:h-full lg:justify-center lg:pt-0">
                        {content}
                        {form.watch('numHuespedes') === 0
                            ?
                            null
                            :
                            page === 1 && Number(form.watch('numHuespedes')) !== form.watch('huespedes').length
                                ?
                                null
                                :
                                page === 2 ?
                                    <Button
                                        type='submit'
                                        className='w-full'
                                    // onPress={() => form.handleSubmit(onSubmit)()}
                                    >
                                        Crear Alojamiento
                                    </Button>
                                    :
                                    <MultistepNavigationButtons
                                        backButtonProps={{ isDisabled: page === 0 }}
                                        className="hidden justify-start lg:flex"
                                        nextButtonProps={{
                                            disabled: status === 'executing' || loading ? true : false,
                                            // disabled: form.watch('huespedes')?.length === 0 ? true : false,
                                            children: page === 0 ? "Siguiente" : page === 1 ? "Continuar" : "Finalizar",
                                        }}
                                        onBack={onBack}
                                        onNext={onNext}
                                    />
                        }
                    </form>
                </FormProvider>
            </MultiStepSidebar>
        </>
    )
}

export default FormAlojamiento