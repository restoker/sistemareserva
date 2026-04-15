'use client';

import { Alquileres, Caja, Egresos, Ingresos, Producto, Proveedores, TipoComprobante, Venta } from '@/interfaces';
import React, { useMemo, useState } from 'react';
import ModalAddProduct from './ModalAddProduct';
import { reabastecerStore } from '@/store/reabastecerStore';

interface IProps {
    caja: Caja;
    egresos: Egresos[];
    otrosIngresos: Ingresos[];
    ingresosVenta: Ingresos[];
    alquileres: Alquileres[];
    ventas: Venta[]
    tiposComprobantes: TipoComprobante[]
    proveedores: Proveedores[]
    productos: Producto[]
}

const FormReabastecer = ({ caja, egresos, otrosIngresos, ingresosVenta, alquileres, ventas, tiposComprobantes, proveedores, productos }: IProps) => {
    const [efectivo, setEfectivo] = useState(0);

    const { handleOpen, open } = reabastecerStore();

    const totalOtrosIngresos = useMemo(() => {
        // console.log("Calculating total...");
        return otrosIngresos.reduce((sum, ingreso) => {
            if (ingreso.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + ingreso.monto);
            }
            return sum + ingreso.monto;
        }, 0);
    }, [otrosIngresos]);

    const ingresosVentaTotal = useMemo(() => {
        return ingresosVenta.reduce((acc, ingreso) => {

            if (ingreso.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + ingreso.monto);
            }
            return acc + ingreso.monto;
        }, 0);
    }, [ingresosVenta]);

    const alquileresTotal = useMemo(() => {
        return alquileres.reduce((acc, alquiler) => {

            if (alquiler.tipoPago.nombre.toLowerCase() === 'efectivo') {
                setEfectivo((state) => state + alquiler.recivio);
            }
            return acc + alquiler.recivio;
        }, 0);
    }, [alquileres]);

    const egresosTotal = useMemo(() => {
        return egresos.reduce((acc, egreso) => acc + egreso.monto, 0);
        // setegresosResumen(total);
        // setTotal(state => state - total);
    }, [egresos]);

    return (
        <div>
            <ModalAddProduct productos={productos} />

        </div>
    )
}

export default FormReabastecer