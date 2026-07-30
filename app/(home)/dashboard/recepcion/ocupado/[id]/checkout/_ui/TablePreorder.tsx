'use client';

// import formatPrice from "@/lib/format-price";
import TablaProducto from "./TablaProducto";
import TablaHabitacion from "./TablaHabitacion";
import { AdelantoRoom, Adicional, Habitacion, Hospedaje, Recojo, TipoComprobante, TipoDocumento, TipoPago } from "@/interfaces";
import { usePreOrderStore } from "@/store/preOrderStore";
import { useEffect, useState } from "react";
import formatPrice from "@/lib/format-price";

export interface DataNormalizada {
    id: number;
    realId: string;
    nombre: string;
    fecha: string;
    estado: string | null;
    precioUnidad: number;
    total: number | null;
    cantidad: number;
    resumen: string;
    isHospedaje: boolean;
    imagen: string | null;
}

interface TableProOrderProps {
    habitacion: Habitacion,
    extrasHabitacion: Adicional[],
    estadia: Hospedaje,
    tiposDePago: TipoPago[],
    tiposDocumento: TipoDocumento[],
    adelantos: AdelantoRoom[],
    tipoComprobante: TipoComprobante[],
    recojo?: Recojo,
}

const TablePreorder = ({ habitacion, extrasHabitacion, estadia, tiposDePago, tiposDocumento, adelantos, tipoComprobante, recojo }: TableProOrderProps) => {
    const { setInitalDataRoom, setInitialDataExtra, handleFee } = usePreOrderStore();
    const [goblaTotal, setGoblaTotal] = useState(0);
    // console.log(extrasHabitacion);
    // TODO: crear la interfaza o modificar la existente para permitir los extras de la habitacion ocupada

    // TODO: normalizar los datos de la habitacion: nombre, fecha, estado, precio/unidad, precio, cantidad, resumen
    function getDaysBetweenDates(date1: Date, date2: Date) {
        // The number of milliseconds in one day
        const ONE_DAY_MS = 1000 * 60 * 60 * 24; // 86,400,000 milliseconds
        // Reset time components to midnight to consistently calculate full days,
        // which helps to ignore the time of day and timezone shifts (like DST).
        const start = new Date(date1);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date2);
        end.setHours(0, 0, 0, 0);
        // Calculate the difference in milliseconds (Math.abs ensures a positive result)
        const differenceMs = Math.abs(end.getTime() - start.getTime());
        // Convert back to days and round the result
        // Using Math.round() helps mitigate off-by-one errors during DST changes
        return Math.round(differenceMs / ONE_DAY_MS);
    }

    useEffect(() => {
        // calcular el total a pagar
        const total = extrasHabitacion.reduce((acc, data) => acc + data.total!, 0);
        // const montoBase = Number((total / 1.18).toFixed(2));
        // const igv = total - montoBase;
        setGoblaTotal(() => total + estadia.pago);
    }, [extrasHabitacion])

    const calculateExtraFee = (fechaSalida: Date): number => {
        // TODO: calcular el fee de los extras
        const hour = fechaSalida.getHours();
        const actuallTime = new Date().getHours();
        if (hour > actuallTime) {
            // si la hora de salida es mayor a la hora actual, entonces no se cobra el fee
            return 0;
        }

        if (hour + 1 < actuallTime) {
            // si la hora de salida es menor a la hora actual, entonces se cobra el fee
            handleFee(Number((estadia.precioAcordado / 2).toFixed(2)))
            return Number((estadia.precioAcordado / 2).toFixed(2));
        }

        return 0;
    }
    // console.log(calculateExtraFee(estadia[0].fechaSalida));
    //crear una interfaz de habitacionNormalizada
    useEffect(() => {

        // console.log(calculateExtraFee(estadia[0].fechaSalida));
        const habitacionNormalizada: DataNormalizada[] = [
            {
                id: 0,
                realId: habitacion.id,
                nombre: habitacion.nombre!,
                fecha: new Date(estadia.fechaEntrada).toLocaleString(),
                estado: estadia.estadoPago,
                precioUnidad: habitacion.precio,
                total: estadia.precioAcordado! * getDaysBetweenDates(new Date(estadia.fechaEntrada), new Date(estadia.fechaSalida)) + calculateExtraFee(estadia.fechaSalida),
                cantidad: getDaysBetweenDates(new Date(estadia.fechaEntrada), new Date(estadia.fechaSalida)),
                resumen: estadia.observation || 'Sin observación',
                isHospedaje: true,
                imagen: habitacion.tipoHabitacion.imagen,
            }
        ]

        const extrasNormalizados = extrasHabitacion.map((extra, i) => ({
            id: +i + 1,
            realId: extra.id,
            nombre: extra.producto.nombre,
            fecha: extra.createdAt ? new Date(extra.createdAt).toLocaleString() : '',
            estado: extra.isPaid ? 'pagado' : 'pendiente',
            precioUnidad: extra.producto.precioTurista,
            total: extra.total,
            cantidad: extra.cantidad,
            resumen: extra.observacion || 'Sin observación',
            isHospedaje: false,
            imagen: extra.producto.imagen,
        }));

        if (recojo) {
            extrasNormalizados.push({
                id: extrasNormalizados.length + 1,
                realId: recojo.id,
                nombre: recojo.esSoloTraslado ? 'Traslado' : !recojo.esSoloTraslado && !recojo.traslado ? 'Recojo' : 'Recojo y traslado',
                fecha: new Date(recojo.hora).toLocaleString(),
                estado: recojo.isPaid ? 'pagado' : 'pendiente',
                precioUnidad: recojo.precio,
                total: recojo.precio,
                cantidad: 1,
                resumen: recojo.observacion || 'Sin observación',
                isHospedaje: false,
                imagen: '',
            });
        }

        setInitialDataExtra(extrasNormalizados);
        setInitalDataRoom(habitacionNormalizada);
    }, [])

    return (
        <div className="flex flex-col">
            <div className="text-white text-right flex flex-col rounded-xl self-end w-fit border border-zinc-200 p-2">
                <div>Deuda generada: <span className="font-bold text-xl text-lime-100">{formatPrice(goblaTotal)}</span></div>
                <div className="border-b-1 border-zinc-200">Adelantos: <span className="font-bold text-xl text-red-100">{formatPrice(estadia.adelanto as number)}</span></div>
                <div className="font-bold">Saldo Neto a pagar: <span className="font-bold text-xl text-red-400">{formatPrice(goblaTotal - (estadia.adelanto as number))}</span></div>
            </div>
            <TablaHabitacion estadia={estadia} tipoComprobante={tipoComprobante} idRoom={habitacion.id} tiposDePago={tiposDePago} tiposDocumento={tiposDocumento} />
            <TablaProducto tipoComprobante={tipoComprobante} idRoom={habitacion.id} tiposDePago={tiposDePago} tiposDocumento={tiposDocumento} />
        </div>
    )
}

export default TablePreorder