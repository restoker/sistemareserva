export interface Hospedaje {
    id: string;
    fechaEntrada: Date;
    fechaSalida: Date;
    adelanto: number | null;
    estadoPago: string;
    precioAcordado: number;
    estadia: string | null;
    observation: string | null;
    pago: number;
    checkOut: boolean | null;
    // huespedId: string;
    habitacionId: string;
    tipoPagoId: string;
    createdByUserId: string | null;
    modifiedByUserId: string | null;
    clienteReservanteId: string | null;
    numeroPersonas: number | null;
}