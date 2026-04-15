'use client';

import { Alquileres, Caja, Egresos, Ingresos, Venta } from '@/interfaces';
import React, { useState } from 'react'

interface IProps {
    caja: Caja;
    egresos: Egresos[];
    otrosIngresos: Ingresos[];
    ingresosVenta: Ingresos[];
    alquileres: Alquileres[];
    ventas: Venta[]
}

const FormReabastecer = ({ }: IProps) => {
    const [efectivo, setEfectivo] = useState(0);
    return (
        <div>FormReabastecer</div>
    )
}

export default FormReabastecer