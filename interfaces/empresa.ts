export interface Empresa {
    id: string | null;
    nombre: string;
    direccion: string;
    razonSocial: string;
    ruc: string;
    telefono: string;
    email: string;
    igv: number;
    ciudad: string;
    usuarioSol?: string | null;
    haveCert?: boolean | null;
    claveSol?: string | null;
    passwordCertificadoDigital?: string | null;
    produccion: boolean | null;
    color?: string | null;
    rubro?: string | null;
    logo?: string | null;
    clienteId?: string | null;
    clienteSecret?: string | null;
    isActive: boolean | null;
    createdAt: Date | null;
    pathCert?: string | null;
    ubigeo?: string | null;
    provincia?: string | null;
    distrito?: string | null;
    departamento?: string | null;
}