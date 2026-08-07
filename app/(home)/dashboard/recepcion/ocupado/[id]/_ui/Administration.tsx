'use client';

import { useDisclosure } from '@heroui/react';
import DejarAdelantoForm from './DejarAdelantoForm';
import { Habitacion, Hospedaje, TipoComprobante, TipoPago } from '@/interfaces';
import { useState } from 'react';
import ModalDeleteEstadia from './ModalDeleteEstadia';
import { useRouter } from 'next/navigation';
import {
    BanknotesIcon,
    ArrowsRightLeftIcon,
    ReceiptPercentIcon,
    IdentificationIcon,
    TrashIcon,
    ChevronRightIcon,
    BuildingOfficeIcon,
    SparklesIcon,
} from '@heroicons/react/24/outline';

const Administration = ({
    room,
    hospedaje,
    tiposPago,
    tipoComprobantes,
}: {
    room: Habitacion;
    hospedaje: Hospedaje;
    tiposPago: TipoPago[];
    tipoComprobantes: TipoComprobante[];
}) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [open, setOpen] = useState(false);
    const router = useRouter();

    const actionCards = [
        {
            id: 'adelanto',
            title: 'Dejar Adelanto',
            subtitle: 'Registrar abonos o pagos parciales a la cuenta del huésped',
            icon: BanknotesIcon,
            badge: 'Pago Parcial',
            bgGradient: 'from-lime-500/10 via-emerald-500/5 to-transparent',
            borderColor: 'hover:border-lime-500/50',
            iconBg: 'bg-lime-500/10 border-lime-500/30 text-lime-400',
            badgeBg: 'bg-lime-500/10 text-lime-400 border-lime-500/30',
            onClick: () => onOpenChange(),
        },
        {
            id: 'cambiar',
            title: 'Cambiar de Habitación',
            subtitle: 'Trasladar la estadía activa a otra habitación desocupada',
            icon: ArrowsRightLeftIcon,
            badge: 'Reasignar',
            bgGradient: 'from-sky-500/10 via-blue-500/5 to-transparent',
            borderColor: 'hover:border-sky-500/50',
            iconBg: 'bg-sky-500/10 border-sky-500/30 text-sky-400',
            badgeBg: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
            onClick: () =>
                router.push(
                    `/dashboard/recepcion/ocupado/${room.id}/cambiar?hospedajeId=${hospedaje.id}`
                ),
        },
        {
            id: 'precuenta',
            title: 'Pre Cuenta / Checkout',
            subtitle: 'Revisar consumos, emitir comprobante y finalizar estadía',
            icon: ReceiptPercentIcon,
            badge: 'Cierre',
            bgGradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
            borderColor: 'hover:border-amber-500/50',
            iconBg: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
            badgeBg: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
            onClick: () =>
                router.push(`/dashboard/recepcion/ocupado/${room.id}/checkout`),
        },
        {
            id: 'tarjeta',
            title: 'Tarjeta de Registro',
            subtitle: 'Generar e imprimir la ficha oficial de hospedaje en PDF',
            icon: IdentificationIcon,
            badge: 'Documento PDF',
            bgGradient: 'from-teal-500/10 via-cyan-500/5 to-transparent',
            borderColor: 'hover:border-teal-500/50',
            iconBg: 'bg-teal-500/10 border-teal-500/30 text-teal-400',
            badgeBg: 'bg-teal-500/10 text-teal-400 border-teal-500/30',
            onClick: () =>
                router.push(`/dashboard/recepcion/ocupado/${room.id}/tarjeta`),
        },
        {
            id: 'eliminar',
            title: 'Eliminar Hospedaje',
            subtitle: 'Anular el registro de alojamiento de la base de datos',
            icon: TrashIcon,
            badge: 'Zona de Peligro',
            bgGradient: 'from-rose-500/10 via-red-500/5 to-transparent',
            borderColor: 'hover:border-rose-500/50',
            iconBg: 'bg-rose-500/10 border-rose-500/30 text-rose-400',
            badgeBg: 'bg-rose-500/10 text-rose-400 border-rose-500/30',
            onClick: () => setOpen(true),
            isDanger: true,
        },
    ];

    return (
        <>
            <DejarAdelantoForm
                hospedaje={hospedaje}
                isOpen={isOpen}
                onOpen={onOpen}
                onOpenChange={onOpenChange}
                tiposPago={tiposPago}
                tipoComprobantes={tipoComprobantes}
            />
            <ModalDeleteEstadia
                open={open}
                setOpen={setOpen}
                hospedaje={hospedaje}
                room={room}
            />

            <div className="flex flex-col gap-8 max-w-6xl mx-auto w-full py-6">
                {/* Header Summary Banner */}
                <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center font-bold">
                                    <BuildingOfficeIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <span className="text-xs font-semibold text-lime-400 uppercase tracking-wider">
                                        Gestión de Hospedaje Activo
                                    </span>
                                    <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-100">
                                        Habitación N° {room.numero} {room.nombre ? `- ${room.nombre}` : ''}
                                    </h1>
                                </div>
                            </div>
                            <p className="text-xs md:text-sm text-zinc-400 font-normal">
                                Seleccione una de las acciones para administrar el estado, pagos o ficha de registro.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 self-start md:self-center shrink-0">
                            <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1.5 shadow-sm">
                                <SparklesIcon className="w-3.5 h-3.5" />
                                Estado: Ocupada
                            </span>
                            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-300 border border-zinc-700">
                                Piso {room.nivel}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {actionCards.map((card) => {
                        const Icon = card.icon;
                        return (
                            <div
                                key={card.id}
                                onClick={card.onClick}
                                className={`group relative bg-zinc-900/80 border border-zinc-800/90 ${card.borderColor} rounded-2xl p-6 cursor-pointer transition-all duration-300 shadow-lg hover:shadow-2xl hover:-translate-y-1 flex flex-col justify-between overflow-hidden min-h-[190px]`}
                            >
                                <div className={`absolute inset-0 bg-linear-to-br ${card.bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none`} />

                                <div className="relative z-10 flex flex-col gap-4">
                                    <div className="flex items-center justify-between">
                                        <div className={`w-12 h-12 rounded-xl border flex items-center justify-center ${card.iconBg} transition-transform group-hover:scale-110 duration-300 shadow-md`}>
                                            <Icon className="w-6 h-6" />
                                        </div>
                                        <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${card.badgeBg}`}>
                                            {card.badge}
                                        </span>
                                    </div>

                                    <div>
                                        <h3 className={`text-lg font-bold ${card.isDanger ? 'text-rose-400 group-hover:text-rose-300' : 'text-zinc-100 group-hover:text-lime-400'} transition-colors`}>
                                            {card.title}
                                        </h3>
                                        <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                                            {card.subtitle}
                                        </p>
                                    </div>
                                </div>

                                <div className="relative z-10 mt-6 pt-4 border-t border-zinc-800/80 flex items-center justify-between text-xs font-semibold text-zinc-400 group-hover:text-zinc-200 transition-colors">
                                    <span>Gestionar</span>
                                    <ChevronRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-300" />
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
};

export default Administration;