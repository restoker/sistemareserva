'use client';
import { Alquileres, Caja, Egresos, Ingresos, Recojo, Venta } from '@/interfaces'
import formatPrice from '@/lib/format-price';
// import { set } from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import ModalCerrarCaja from './ModalCerrarCaja';
import { Button, Card, Chip, cn } from '@heroui/react';
import { Icon } from '@iconify/react';

interface IProps {
    caja: Caja;
    egresos: Egresos[];
    otrosIngresos: Ingresos[];
    ingresosVenta: Ingresos[];
    alquileres: Alquileres[];
    ventas: Venta[]
    recojos: Recojo[];
}

const CurrentCajaState = ({ caja, egresos, otrosIngresos, ingresosVenta, alquileres, ventas, recojos }: IProps) => {
    const [egresosResumen, setegresosResumen] = useState(0);
    const [closemodal, setClosemodal] = useState(false);
    // const [otros, setOtros] = useState(0);
    // const [ingresos, setIngresos] = useState(0);
    // const [alquiler, setAlquiler] = useState(0);
    const [plin, setPlin] = useState(0);
    const [yape, setYape] = useState(0);
    const [tarjeta, setTarjeta] = useState(0);
    const [efectivo, setEfectivo] = useState(0);
    const [total, setTotal] = useState(0);



    // useEffect(() => {
    //     if (otrosIngresos.length === 0) return;
    //     const total = otrosIngresos.reduce((acc, ingreso) => {
    //         if (ingreso.tipoPago.nombre.toLowerCase() === 'plin') {
    //             setPlin((state) => state + ingreso.monto);
    //         }
    //         if (ingreso.tipoPago.nombre.toLowerCase() === 'yape') {
    //             setYape((state) => state + ingreso.monto);
    //         }
    //         if (ingreso.tipoPago.nombre.includes('Tarjeta')) {
    //             setTarjeta((state) => state + ingreso.monto);
    //         }
    //         return acc + ingreso.monto;
    //     }, 0);
    //     setTotal(state => state + total);
    // }, [otrosIngresos]);
    const totalOtrosIngresos = useMemo(() => {
        // console.log("Calculating total...");
        return otrosIngresos.reduce((sum, ingreso) => {
            if (ingreso.tipoPago.nombre.toLowerCase() === 'plin') {
                setPlin((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.toLowerCase() === 'yape') {
                setYape((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.includes('Tarjeta')) {
                setTarjeta((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + ingreso.monto);
            }
            return sum + ingreso.monto;
        }, 0);
    }, [otrosIngresos]);
    // useEffect(() => {
    //     if (ingresosVenta.length === 0) return;
    //     const total = ingresosVenta.reduce((acc, ingreso) => {
    //         if (ingreso.tipoPago.nombre.toLowerCase() === 'plin') {
    //             setPlin((state) => state + ingreso.monto);
    //         }
    //         if (ingreso.tipoPago.nombre.toLowerCase() === 'yape') {
    //             setYape((state) => state + ingreso.monto);
    //         }
    //         if (ingreso.tipoPago.nombre.includes('Tarjeta')) {
    //             setTarjeta((state) => state + ingreso.monto);
    //         }
    //         return acc + ingreso.monto;
    //     }, 0);
    //     setTotal(state => state + total);
    // }, [ingresosVenta]);

    const ingresosVentaTotal = useMemo(() => {
        return ingresosVenta.reduce((acc, ingreso) => {
            if (ingreso.tipoPago.nombre.toLowerCase() === 'plin') {
                setPlin((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.toLowerCase() === 'yape') {
                setYape((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.includes('Tarjeta')) {
                setTarjeta((state) => state + ingreso.monto);
            }
            if (ingreso.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + ingreso.monto);
            }
            return acc + ingreso.monto;
        }, 0);
    }, [ingresosVenta]);


    // useEffect(() => {
    //     if (alquileres.length === 0) return;
    //     // const total = alquileres.reduce((acc, alquiler) => acc + (alquiler.recivio), 0);
    //     const total = alquileres.reduce((acc, alquiler) => {
    //         if (alquiler.tipoPago.nombre.toLowerCase() === 'plin') {
    //             setPlin((state) => state + alquiler.recivio);
    //         }
    //         if (alquiler.tipoPago.nombre.toLowerCase() === 'yape') {
    //             setYape((state) => state + alquiler.recivio);
    //         }
    //         if (alquiler.tipoPago.nombre.includes('Tarjeta')) {
    //             setTarjeta((state) => state + alquiler.recivio);
    //         }
    //         return acc + alquiler.recivio;
    //     }, 0);
    //     setTotal(state => state + total);
    // }, [alquileres]);

    const alquileresTotal = useMemo(() => {
        return alquileres.reduce((acc, alquiler) => {
            if (alquiler.tipoPago.nombre.toLowerCase() === 'plin') {
                setPlin((state) => state + alquiler.recivio);
            }
            if (alquiler.tipoPago.nombre.includes('YAPE')) {
                setYape((state) => state + alquiler.recivio);
            }
            if (alquiler.tipoPago.nombre.includes('Tarjeta')) {
                setTarjeta((state) => state + alquiler.recivio);
            }
            if (alquiler.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + alquiler.recivio);
            }
            return acc + alquiler.recivio;
        }, 0);
    }, [alquileres]);

    const recojosTotal = useMemo(() => {
        // return recojos.reduce((acc, recojo) => {
        //     if (recojo.tipoPago.nombre.toLowerCase() === 'plin') {
        //         setPlin((state) => state + recojo.recivio);
        //     }
        //     if (recojo.tipoPago.nombre.includes('YAPE')) {
        //         setYape((state) => state + recojo.recivio);
        //     }
        //     if (recojo.tipoPago.nombre.includes('Tarjeta')) {
        //         setTarjeta((state) => state + recojo.recivio);
        //     }
        //     if (recojo.tipoPago.nombre.toLowerCase() === 'efectivo') {
        //         setEfectivo((state) => state + recojo.recivio);
        //     }
        //     return acc + recojo.recivio;
        // }, 0);
    }, [recojos]);


    // useEffect(() => {
    //     if (egresos.length === 0) return;
    //     const total = egresos.reduce((acc, egreso) => acc + egreso.monto, 0);
    //     setegresosResumen(total);
    //     setTotal(state => state - total);
    // }, [egresos]);

    const egresosTotal = useMemo(() => {
        return egresos.reduce((acc, egreso) => acc + egreso.monto, 0);
        // setegresosResumen(total);
        // setTotal(state => state - total);
    }, [egresos]);

    // console.log(caja.montoApertura + totalOtrosIngresos + ingresosVentaTotal + alquileresTotal - egresosTotal);

    const handleCajaChange = () => {
        setClosemodal(true);
    }

    const data = [
        {
            title: "Total Users",
            value: "5,400",
            change: "33%",
            changeType: "positive",
            trendChipPosition: "top",
            iconName: "solar:users-group-rounded-linear",
        },
        {
            title: "Total Sales",
            value: "$15,400",
            change: "0.0%",
            changeType: "neutral",
            trendChipPosition: "top",
            iconName: "solar:wallet-money-outline",
        },
        {
            title: "Net Profit",
            value: "$10,400",
            change: "3.3%",
            changeType: "negative",
            trendChipPosition: "top",
            iconName: "solar:hand-money-linear",
        },
    ];

    return (
        <>
            <div className="bg-gray-50 py-5 dark:bg-zinc-800">
                <ModalCerrarCaja open={closemodal} setOpen={setClosemodal} idCaja={caja.id} monto={caja.montoApertura + totalOtrosIngresos + ingresosVentaTotal + alquileresTotal - egresosTotal} />
                {/* <div className="bg-gray-50 py-2 dark:bg-zinc-800">
                <div className="mx-auto max-w-2xl px-6 lg:max-w-7xl lg:px-8">
                    <div className='flex justify-between'>
                        <h2 className="text-3xl font-bold text-lime-600 dark:text-lime-400">Caja de: {caja.usuario.name}</h2>
                        <div>
                            <button
                                className="bg-red-500 text-white px-4 py-2 rounded cursor-pointer font-bold hover:bg-red-400"
                                onClick={() => handleCajaChange()}
                            >
                                Cerrar caja
                            </button>
                        </div>
                    </div>
                    <div className="mt-10 grid gap-4 lg:grid-cols-3 lg:grid-rows-2">
                        <div className="relative lg:row-span-2">
                            <div className="absolute inset-px rounded-lg lg:rounded-l-4xl bg-linear-to-b from-zinc-950 to-blue-500" />
                            <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-lg)+1px)] lg:rounded-l-[calc(2rem+1px)]">
                                <div className="px-8 pt-8 pb-3 sm:px-10 sm:pt-10 sm:pb-0">
                                    <p className="mt-2 text-lg font-medium tracking-tight text-gray-950 max-lg:text-center dark:text-white">
                                        Ingresos de la caja
                                    </p>
                                    <p className="mt-2 max-w-lg text-sm/6 text-gray-600 max-lg:text-center dark:text-gray-200">
                                        Datos relevantes de la apertuda de la caja y resumen de las ganancias del día de la caja.
                                    </p>
                                </div>
                                <div className="@container relative min-h-120 w-full grow max-lg:mx-auto max-lg:max-w-sm">
                                    <div className="absolute inset-x-10 top-10 bottom-0 overflow-hidden rounded-t-[12cqw] border-x-[3cqw] border-t-[3cqw] border-gray-700 bg-gray-900 shadow-2xl dark:shadow-none dark:outline dark:outline-white/20">
                                        <div className='p-3 flex flex-col space-y-2'>
                                            <p className='text-white font-bold'>
                                                Fecha de Apertura:{" "}
                                                <span className='font-normal'>{new Date(caja.fechaApertura!).toLocaleDateString('es-ES', { timeZone: 'America/Argentina/Buenos_Aires' })}</span>
                                            </p>
                                            <p className='text-white font-bold'>
                                                Hora de Apertura:{" "}
                                                <span className='font-normal'>{new Date(caja.fechaApertura!).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
                                            </p>
                                        </div>
                                        <div className='p-3 space-y-3'>
                                            <p className='text-cyan-100 font-bold'>Monto de apertura de caja:{" "}
                                                <span className='font-normal'>{formatPrice(caja.montoApertura)}</span>
                                            </p>
                                            <p className='text-cyan-100 font-bold'>Otros ingresos:{" "}
                                                <span className='font-normal'>{formatPrice(parseFloat(totalOtrosIngresos.toFixed(2)))}</span>
                                            </p>
                                            <p className='text-cyan-100 font-bold'>Efectivo en la caja:{" "}
                                                <span className='font-normal'>{formatPrice(parseFloat(efectivo.toFixed(2)))}</span>
                                            </p>

                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pointer-events-none absolute inset-px rounded-lg shadow-sm outline outline-black/5 lg:rounded-l-4xl dark:outline-white/15" />
                        </div>

                        <div className="relative max-lg:row-start-1">
                            <div className="absolute inset-px rounded-lg max-lg:rounded-t-4xl bg-linear-to-b from-zinc-950 to-lime-500" />
                            <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-lg)+1px)] max-lg:rounded-t-[calc(2rem+1px)]">
                                <div className="px-8 pt-8 sm:px-10 sm:pt-10">
                                    <p className="mt-2 text-lg font-medium tracking-tight text-gray-950 max-lg:text-center dark:text-zinc-50">
                                        Pagos Virtuales
                                    </p>
                                    <p className="mt-2 max-w-lg text-sm/6 text-gray-600 max-lg:text-center dark:text-gray-200">
                                        Pagos mediante plataformas digitales, por ejemplo: YAPE, PLIN, etc.
                                    </p>
                                </div>
                                <div className="flex flex-col flex-1 justify-center px-8 max-lg:pt-10 max-lg:pb-12 sm:px-10 lg:pb-2">
                                    <p className='text-purple-300'>Pagos con YAPE: {" "}
                                        <span className='font-normal text-white'>{formatPrice(yape)}</span></p>
                                    <p className='text-white'>Pagos con Tarjeta:  <span className='font-normal text-white'>{formatPrice(tarjeta)}</span></p>
                                    <p className='text-cyan-300'>Pagos con PLIN:  <span className='font-normal text-white'>{formatPrice(plin)}</span></p>
                                </div>
                            </div>
                            <div className="pointer-events-none absolute inset-px rounded-lg shadow-sm outline outline-black/5 max-lg:rounded-t-4xl dark:outline-white/15" />
                        </div>

                        <div className="relative max-lg:row-start-3 lg:col-start-2 lg:row-start-2">
                            <div className="absolute inset-px rounded-lg bg-linear-to-b from-zinc-950 to-red-400" />
                            <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-lg)+1px)]">
                                <div className="px-8 pt-8 sm:px-10 sm:pt-10">
                                    <p className="mt-2 text-lg font-medium tracking-tight text-gray-950 max-lg:text-center dark:text-white">
                                        Egresos
                                    </p>
                                    <div className='p-3 flex flex-col space-y-2'>
                                        <p className='text-white font-bold'>
                                            Total Egresos:{" "}
                                            <span className='font-normal'>{formatPrice(Number(egresosTotal.toFixed(2)))}</span>
                                        </p>

                                    </div>

                                </div>
                                <div className="@container flex flex-1 items-center max-lg:py-6 lg:pb-2">
                                    <img
                                        alt=""
                                        src="https://tailwindcss.com/plus-assets/img/component-images/bento-03-security.png"
                                        className="h-[min(152px,40cqw)] object-cover dark:hidden"
                                    />
                                    <img
                                        alt=""
                                        src="https://tailwindcss.com/plus-assets/img/component-images/dark-bento-03-security.png"
                                        className="h-[min(152px,40cqw)] object-cover not-dark:hidden"
                                    />
                                </div>
                            </div>
                            <div className="pointer-events-none absolute inset-px rounded-lg shadow-sm outline outline-black/5 dark:outline-white/15" />
                        </div>

                        <div className="relative lg:row-span-2">
                            <div className="absolute inset-px rounded-lg bg-linear-to-b from-zinc-950 to-cyan-400 max-lg:rounded-b-4xl lg:rounded-r-4xl" />
                            <div className="relative flex h-full flex-col overflow-hidden rounded-[calc(var(--radius-lg)+1px)] max-lg:rounded-b-[calc(2rem+1px)] lg:rounded-r-[calc(2rem+1px)]">
                                <div className="px-8 pt-8 pb-3 sm:px-10 sm:pt-10 sm:pb-0">
                                    <p className="mt-2 text-lg font-medium tracking-tight text-gray-950 max-lg:text-center dark:text-white">
                                        Resumen
                                    </p>
                                    <p className="mt-2 max-w-lg text-sm/6 text-gray-600 max-lg:text-center dark:text-gray-400">
                                        Sit quis amet rutrum tellus ullamcorper ultricies libero dolor eget sem sodales gravida.
                                    </p>
                                </div>
                                <div className="relative min-h-120 w-full grow">
                                    <div className="absolute top-10 right-0 bottom-0 left-10 overflow-hidden rounded-tl-xl bg-gray-900 shadow-2xl outline outline-white/10 dark:bg-gray-900/60 dark:shadow-none">
                                        <div className="flex bg-gray-900 outline outline-white/5">
                                            <div className="-mb-px flex text-sm/6 font-medium text-gray-400">
                                                <div className="border-r border-b border-r-white/10 border-b-white/20 bg-white/5 px-4 py-2 text-white">
                                                    Resumen total
                                                </div>
                                            </div>
                                        </div>
                                        <div className="px-6 pt-6 pb-14">
                                            <p className='text-cyan-100 font-bold'>Total de Ingresos:{" "}
                                                <span className='font-normal'>{formatPrice(Number((caja.montoApertura + totalOtrosIngresos + ingresosVentaTotal + alquileresTotal - egresosTotal).toFixed(2)))}</span>
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pointer-events-none absolute inset-px rounded-lg shadow-sm outline outline-black/5 max-lg:rounded-b-4xl lg:rounded-r-4xl dark:outline-white/15" />
                        </div>
                    </div>
                </div>
            </div> */}

                <div className='flex justify-between'>
                    <h2 className="text-3xl font-bold text-lime-600 dark:text-lime-400">Caja de: {caja.usuario.name}</h2>
                    <div>
                        <button
                            className="bg-red-500 text-white px-4 py-2 rounded cursor-pointer font-bold hover:bg-red-400"
                            onClick={() => handleCajaChange()}
                        >
                            Cerrar caja
                        </button>
                    </div>
                </div>
                <dl className="grid w-full grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 pt-4">
                    {data.map(({ title, value, change, changeType, iconName, trendChipPosition }, index) => (
                        <Card key={index} className="dark:border-default-100 border border-transparent">
                            <div className="flex p-4">
                                <div
                                    className={cn("mt-1 flex h-8 w-8 items-center justify-center rounded-md", {
                                        "bg-success-50": changeType === "positive",
                                        "bg-warning-50": changeType === "neutral",
                                        "bg-danger-50": changeType === "negative",
                                    })}
                                >
                                    {changeType === "positive" ? (
                                        <Icon className="text-success" icon={iconName} width={20} />
                                    ) : changeType === "neutral" ? (
                                        <Icon className="text-warning" icon={iconName} width={20} />
                                    ) : (
                                        <Icon className="text-danger" icon={iconName} width={20} />
                                    )}
                                </div>

                                <div className="flex flex-col gap-y-2">
                                    <dt className="text-small text-default-500 mx-4 font-medium">{title}</dt>
                                    <dd className="text-default-700 px-4 text-2xl font-semibold">{value}</dd>
                                </div>

                                <Chip
                                    className={cn("absolute right-4", {
                                        "top-4": trendChipPosition === "top",
                                        "bottom-4": trendChipPosition === "bottom",
                                    })}
                                    classNames={{
                                        content: "font-semibold text-[0.65rem]",
                                    }}
                                    color={
                                        changeType === "positive"
                                            ? "success"
                                            : changeType === "neutral"
                                                ? "warning"
                                                : "danger"
                                    }
                                    radius="sm"
                                    size="sm"
                                    startContent={
                                        changeType === "positive" ? (
                                            <Icon height={12} icon={"solar:arrow-right-up-linear"} width={12} />
                                        ) : changeType === "neutral" ? (
                                            <Icon height={12} icon={"solar:arrow-right-linear"} width={12} />
                                        ) : (
                                            <Icon height={12} icon={"solar:arrow-right-down-linear"} width={12} />
                                        )
                                    }
                                    variant="flat"
                                >
                                    {change}
                                </Chip>
                            </div>

                            <div className="bg-default-100">
                                <Button
                                    fullWidth
                                    className="text-default-500 flex justify-start text-xs data-pressed:scale-100"
                                    radius="none"
                                    variant="light"
                                >
                                    View All
                                </Button>
                            </div>
                        </Card>
                    ))}
                </dl>
            </div>
        </>
    )
}

export default CurrentCajaState