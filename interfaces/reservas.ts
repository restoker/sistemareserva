
export interface Reserva {
    id: string;
    adelanto: number | null;
    clienteReservanteId: string;
    estado: 'pendiente' | 'confirmado' | 'cancelado' | 'confirmado-recojo' | 'tomado' | string | null;
    fechaEntrada: Date | string;
    fechaSalida: Date | string;
    habitacionId: string;
    tipoPagoId: string;
    isReingreso: boolean | null;
    reingresoId: string | null;
    pago: number;
    userId: string;
    indice: number;
    duracion: number | null;
    observacion?: string | null;
    horaRecojo?: Date | string | null;
    precioRecojo?: number | null;
    precioTraslado?: number | null;
    precioAcordado?: number | null;
    color?: string | null;
    clienteReservante: {
        nombreCompleto: string;
    };
    habitacion?: {
        numero?: number;
    };
    userReservante?: {
        name?: string;
    };
    recojo?: {
        id: string;
        hora?: Date | string;
        precio?: number;
        isPaid?: boolean | null;
        reservaId?: string | null;
        estanciaId?: string | null;
    };
    // recojo?: Recojo | null;
}