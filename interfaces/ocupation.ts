export interface Ocupacion {
    adelanto: number | null;
    clienteReservanteId: string | null;
    createdByUserId: string | null;
    estadia: 'normal' | 'cancelada' | 'transferencia' | null;
    checkOut: boolean | null;
    estadoPago: string;
    fechaEntrada: Date;
    fechaSalida: Date;
    habitacionId: string;
    huespedId?: string | null;
    id: string;
    modifiedByUserId: string | null;
    observation: string | null;
    pago: number;
    precioAcordado: number;
    tipoPagoId: string;
}