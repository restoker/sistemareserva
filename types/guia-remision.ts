export interface GuiaRemisionDireccion {
    ubigueo: string;
    direccion: string;
    codLocal?: string | null;
    ruc?: string | null;
    latitud?: number | null;
    longitud?: number | null;
}

export interface GuiaRemisionTransportista {
    tipoDoc: string;
    numDoc: string;
    rznSocial: string;
    nroMtc?: string | null;
}

export interface GuiaRemisionVehiculo {
    placa: string;
    nroCirculacion?: string | null;
    codEmisor?: string | null;
    nroAutorizacion?: string | null;
    secundarios?: Array<{
        placa: string;
        nroCirculacion?: string | null;
    }>;
}

export interface GuiaRemisionConductor {
    tipo: 'Principal' | 'Secundario';
    tipoDoc: string;
    nroDoc: string;
    nombres: string;
    apellidos: string;
    licencia: string;
}

export interface GuiaRemisionDocAdicional {
    tipo: string;
    tipoDesc: string;
    nro: string;
    emisor?: string | null;
}

export interface GuiaRemisionDetalleItem {
    codigo: string;
    descripcion: string;
    unidad: string;
    cantidad: number;
    codProdSunat?: string | null;
}

