'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";

// Schemas de validación para los datos de entrada
const empresaSchema = z.object({
    ruc: z.string().length(11, "RUC debe tener 11 dígitos"),
    razonSocial: z.string().min(1, "Razón social es requerida"),
    direccion: z.string().min(1, "Dirección es requerida"),
    ciudad: z.string().min(1, "Ciudad es requerida"),
});

const clienteSchema = z.object({
    tipoDocumentoId: z.string(),
    numeroDocumento: z.string().min(1, "Número de documento es requerido"),
    nombreCompleto: z.string().min(1, "Nombre completo es requerido"),
    direccion: z.string().nullable(),
});

const habitacionSchema = z.object({
    nombre: z.string().nullable(),
    numero: z.number(),
    tipoHabitacion: z.object({
        nombre: z.string(),
    }),
});

const hospedajeSchema = z.object({
    fechaEntrada: z.date(),
    fechaSalida: z.date(),
    precioAcordado: z.number().min(0),
    adelanto: z.number().nullable(),
});

const comprobanteSchema = z.object({
    serie: z.string(),
    correlative: z.number(),
});

const inputSchema = z.object({
    empresa: empresaSchema,
    cliente: clienteSchema,
    hospedaje: hospedajeSchema,
    habitacion: habitacionSchema,
    comprobante: comprobanteSchema,
    tipoComprobante: z.enum(['01', '03']),
    igvPorcentaje: z.number().default(18),
});

// Función auxiliar para formatear fecha a YYYY-MM-DD
const formatDate = (date: Date): string => {
    return date.toISOString().split('T')[0];
};

// Función auxiliar para formatear hora a HH:MM:SS
const formatTime = (date: Date): string => {
    return date.toTimeString().split(' ')[0];
};

// Función auxiliar para formatear monto a 2 decimales
const formatAmount = (amount: number): string => {
    return amount.toFixed(2);
};

// Función auxiliar para calcular número de noches
const calcularNoches = (fechaEntrada: Date, fechaSalida: Date): number => {
    const diffTime = Math.abs(fechaSalida.getTime() - fechaEntrada.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
};

// Función auxiliar para convertir número a letras (monto en palabras)
const numeroALetras = (monto: number): string => {
    // Implementación simplificada - en producción usar una librería completa
    const partes = monto.toFixed(2).split('.');
    const entero = parseInt(partes[0]);
    const decimal = partes[1];

    const unidades = ['', 'UNO', 'DOS', 'TRES', 'CUATRO', 'CINCO', 'SEIS', 'SIETE', 'OCHO', 'NUEVE'];
    const decenas = ['', 'DIEZ', 'VEINTE', 'TREINTA', 'CUARENTA', 'CINCUENTA', 'SESENTA', 'SETENTA', 'OCHENTA', 'NOVENTA'];
    const centenas = ['', 'CIEN', 'DOSCIENTOS', 'TRESCIENTOS', 'CUATROCIENTOS', 'QUINIENTOS', 'SEISCIENTOS', 'SETECIENTOS', 'OCHOCIENTOS', 'NOVECIENTOS'];

    // Simplificación - retorna el monto en formato numérico con palabras básicas
    return `${formatAmount(monto)}/100`;
};

// Función principal para generar XML UBL 2.1
const generarXMLUBL21 = (data: z.infer<typeof inputSchema>): string => {
    const { empresa, cliente, hospedaje, habitacion, comprobante, tipoComprobante, igvPorcentaje } = data;

    // Cálculos
    const noches = calcularNoches(hospedaje.fechaEntrada, hospedaje.fechaSalida);
    const baseImponible = hospedaje.precioAcordado;
    const igv = baseImponible * (igvPorcentaje / 100);
    const total = baseImponible + igv;
    const precioPorNoche = baseImponible / noches;
    const precioSinIgv = precioPorNoche / (1 + igvPorcentaje / 100);

    // Determinar tipo de documento del cliente (6=RUC, 1=DNI, etc.)
    const tipoDocCliente = tipoComprobante === '01' ? '6' : '1';

    // Construir descripción de la línea
    const descripcion = `${habitacion.tipoHabitacion.nombre} - Estadia del ${formatDate(hospedaje.fechaEntrada)} al ${formatDate(hospedaje.fechaSalida)}`;

    // ID del comprobante
    const comprobanteId = `${comprobante.serie}-${String(comprobante.correlative).padStart(6, '0')}`;

    // Monto en letras
    const montoLetras = numeroALetras(total);

    // Construir XML
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
         xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2">
    
    <ext:UBLExtensions>
        <ext:UBLExtension>
            <ext:ExtensionContent/>
        </ext:UBLExtension>
    </ext:UBLExtensions>
    
    <cbc:UBLVersionID>2.1</cbc:UBLVersionID>
    <cbc:CustomizationID>2.0</cbc:CustomizationID>
    <cbc:ID>${comprobanteId}</cbc:ID>
    <cbc:IssueDate>${formatDate(hospedaje.fechaEntrada)}</cbc:IssueDate>
    <cbc:IssueTime>${formatTime(hospedaje.fechaEntrada)}</cbc:IssueTime>
    <cbc:DueDate>${formatDate(hospedaje.fechaEntrada)}</cbc:DueDate>
    <cbc:InvoiceTypeCode listID="0101" listAgencyName="PE:SUNAT" 
                          listName="SUNAT:Identificador de Tipo de Documento" 
                          listURI="urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo01">${tipoComprobante}</cbc:InvoiceTypeCode>
    <cbc:Note languageLocaleID="1000">${montoLetras}</cbc:Note>
    <cbc:DocumentCurrencyCode listID="ISO 4217 Alpha" listName="Currency" 
                               listAgencyName="United Nations Economic Commission for Europe">PEN</cbc:DocumentCurrencyCode>
    <cbc:LineCountNumeric>1</cbc:LineCountNumeric>
    
    <!-- Emisor (Empresa) -->
    <cac:AccountingSupplierParty>
        <cac:Party>
            <cac:PartyIdentification>
                <cbc:ID schemeID="6" schemeName="SUNAT:Identificador de Documento de Identidad" 
                        schemeAgencyName="PE:SUNAT" 
                        schemeURI="urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06">${empresa.ruc}</cbc:ID>
            </cac:PartyIdentification>
            <cac:PartyName>
                <cbc:Name>${empresa.razonSocial.toUpperCase()}</cbc:Name>
            </cac:PartyName>
            <cac:PartyLegalEntity>
                <cbc:RegistrationName>${empresa.razonSocial.toUpperCase()}</cbc:RegistrationName>
                <cac:RegistrationAddress>
                    <cbc:AddressTypeCode>0000</cbc:AddressTypeCode>
                    <cbc:CityName>${empresa.ciudad}</cbc:CityName>
                    <cbc:CountrySubentity>${empresa.ciudad}</cbc:CountrySubentity>
                    <cbc:District>${empresa.ciudad}</cbc:District>
                    <cac:AddressLine>
                        <cbc:Line>${empresa.direccion}</cbc:Line>
                    </cac:AddressLine>
                    <cac:Country>
                        <cbc:IdentificationCode>PE</cbc:IdentificationCode>
                    </cac:Country>
                </cac:RegistrationAddress>
            </cac:PartyLegalEntity>
        </cac:Party>
    </cac:AccountingSupplierParty>
    
    <!-- Cliente -->
    <cac:AccountingCustomerParty>
        <cac:Party>
            <cac:PartyIdentification>
                <cbc:ID schemeID="${tipoDocCliente}" schemeName="SUNAT:Identificador de Documento de Identidad" 
                        schemeAgencyName="PE:SUNAT" 
                        schemeURI="urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo06">${cliente.numeroDocumento}</cbc:ID>
            </cac:PartyIdentification>
            <cac:PartyLegalEntity>
                <cbc:RegistrationName>${cliente.nombreCompleto.toUpperCase()}</cbc:RegistrationName>
            </cac:PartyLegalEntity>
        </cac:Party>
    </cac:AccountingCustomerParty>
    
    ${hospedaje.adelanto && hospedaje.adelanto > 0 ? `
    <!-- Anticipo -->
    <cac:PrepaidPayment>
        <cbc:ID schemeName="Anticipo" schemeAgencyName="PE:SUNAT">${comprobanteId}-ANT</cbc:ID>
        <cbc:PaidAmount currencyID="PEN">${formatAmount(hospedaje.adelanto)}</cbc:PaidAmount>
        <cbc:PaidDate>${formatDate(hospedaje.fechaEntrada)}</cbc:PaidDate>
    </cac:PrepaidPayment>
    ` : ''}
    
    <!-- Totales de Impuestos -->
    <cac:TaxTotal>
        <cbc:TaxAmount currencyID="PEN">${formatAmount(igv)}</cbc:TaxAmount>
        <cac:TaxSubtotal>
            <cbc:TaxableAmount currencyID="PEN">${formatAmount(baseImponible)}</cbc:TaxableAmount>
            <cbc:TaxAmount currencyID="PEN">${formatAmount(igv)}</cbc:TaxAmount>
            <cac:TaxCategory>
                <cbc:ID schemeID="UN/ECE 5305" schemeName="Tax Category Identifier" 
                        schemeAgencyName="United Nations Economic Commission for Europe">S</cbc:ID>
                <cac:TaxScheme>
                    <cbc:ID schemeID="UN/ECE 5153" schemeAgencyID="6">1000</cbc:ID>
                    <cbc:Name>IGV</cbc:Name>
                    <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
                </cac:TaxScheme>
            </cac:TaxCategory>
        </cac:TaxSubtotal>
    </cac:TaxTotal>
    
    <!-- Totales Monetarios -->
    <cac:LegalMonetaryTotal>
        <cbc:LineExtensionAmount currencyID="PEN">${formatAmount(baseImponible)}</cbc:LineExtensionAmount>
        <cbc:TaxInclusiveAmount currencyID="PEN">${formatAmount(total)}</cbc:TaxInclusiveAmount>
        ${hospedaje.adelanto && hospedaje.adelanto > 0 ? `<cbc:PrepaidAmount currencyID="PEN">${formatAmount(hospedaje.adelanto)}</cbc:PrepaidAmount>` : ''}
        <cbc:PayableAmount currencyID="PEN">${formatAmount(hospedaje.adelanto ? total - hospedaje.adelanto : total)}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>
    
    <!-- Líneas de Factura -->
    <cac:InvoiceLine>
        <cbc:ID>1</cbc:ID>
        <cbc:InvoicedQuantity unitCode="NIU" unitCodeListID="UN/ECE rec 20" 
                              unitCodeListAgencyName="United Nations Economic Commission for Europe">${noches}</cbc:InvoicedQuantity>
        <cbc:LineExtensionAmount currencyID="PEN">${formatAmount(baseImponible)}</cbc:LineExtensionAmount>
        <cac:PricingReference>
            <cac:AlternativeConditionPrice>
                <cbc:PriceAmount currencyID="PEN">${formatAmount(precioPorNoche)}</cbc:PriceAmount>
                <cbc:PriceTypeCode listName="SUNAT:Indicador de Tipo de Precio" 
                                   listAgencyName="PE:SUNAT" 
                                   listURI="urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo16">01</cbc:PriceTypeCode>
            </cac:AlternativeConditionPrice>
        </cac:PricingReference>
        <cac:TaxTotal>
            <cbc:TaxAmount currencyID="PEN">${formatAmount(igv)}</cbc:TaxAmount>
            <cac:TaxSubtotal>
                <cbc:TaxableAmount currencyID="PEN">${formatAmount(baseImponible)}</cbc:TaxableAmount>
                <cbc:TaxAmount currencyID="PEN">${formatAmount(igv)}</cbc:TaxAmount>
                <cac:TaxCategory>
                    <cbc:ID schemeID="UN/ECE 5305" schemeName="Tax Category Identifier" 
                            schemeAgencyName="United Nations Economic Commission for Europe">S</cbc:ID>
                    <cbc:Percent>${formatAmount(igvPorcentaje)}</cbc:Percent>
                    <cbc:TaxExemptionReasonCode listAgencyName="PE:SUNAT" 
                                                 listName="SUNAT:Codigo de Tipo de Afectación del IGV" 
                                                 listURI="urn:pe:gob:sunat:cpe:see:gem:catalogos:catalogo07">10</cbc:TaxExemptionReasonCode>
                    <cac:TaxScheme>
                        <cbc:ID schemeID="UN/ECE 5153" schemeName="Tax Scheme Identifier" 
                                schemeAgencyName="United Nations Economic Commission for Europe">1000</cbc:ID>
                        <cbc:Name>IGV</cbc:Name>
                        <cbc:TaxTypeCode>VAT</cbc:TaxTypeCode>
                    </cac:TaxScheme>
                </cac:TaxCategory>
            </cac:TaxSubtotal>
        </cac:TaxTotal>
        <cac:Item>
            <cbc:Description>${descripcion}</cbc:Description>
            <cac:SellersItemIdentification>
                <cbc:ID>HAB${habitacion.numero}</cbc:ID>
            </cac:SellersItemIdentification>
        </cac:Item>
        <cac:Price>
            <cbc:PriceAmount currencyID="PEN">${formatAmount(precioSinIgv)}</cbc:PriceAmount>
        </cac:Price>
    </cac:InvoiceLine>
    
</Invoice>`;

    return xml;
};

const getTokenSunat = async (clientId: string, clientSecret: string) => {
    try {
        const data = await fetch(`https://api-seguridad.sunat.gob.pe/v1/clientesextranet/${clientId}/oauth2/token/`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    'grant_type': 'client_credentials',//credencialesobtenidas al registrar la app en la sunat
                    'scope': 'https://api.sunat.gob.pe/v1/contribuyente/contribuyentes',
                    'client_id': clientId,
                    'client_secret': clientSecret
                })
            })
        const dataWithToken = await data.json();
        return dataWithToken as { access_token: string, expires_in: number, token_type: string };
    } catch (e) {
        return null;
    }


}

export const crearFacturacion = actionClient
    .inputSchema(inputSchema)
    .action(async ({ parsedInput: { cliente, empresa, hospedaje, habitacion, comprobante, tipoComprobante, igvPorcentaje } }) => {
        try {

            //   await crearFacturacion({
            //   empresa: { ruc, razonSocial, direccion, ciudad },
            //   cliente: { tipoDocumentoId, numeroDocumento, nombreCompleto, direccion },
            //   hospedaje: { fechaEntrada, fechaSalida, precioAcordado, adelanto },
            //   habitacion: { nombre, numero, tipoHabitacion },
            //   comprobante: { serie, correlative },
            //   tipoComprobante: '01' // o '03'
            // })
            const xml = generarXMLUBL21({
                cliente,
                empresa,
                hospedaje,
                habitacion,
                comprobante,
                tipoComprobante,
                igvPorcentaje,
            });

            console.log(xml);

            return {
                ok: true,
                msg: 'Comprobante generado correctamente',
                xml,
                tipoComprobante: tipoComprobante === '01' ? 'Factura' : 'Boleta'
            };
        } catch (error) {
            // console.error('Error generando XML:', error);
            return {
                ok: false,
                msg: 'Error al generar el XML de facturación'
            };
        }
    });



export const consultar = async () => {
    const clientId = process.env.SUNAT_CLIENTE_ID;
    const clientSecret = process.env.SUNAT_CLIENTE_SECRET;
    if (!clientId || !clientSecret) {
        return {
            ok: false,
            msg: 'Error al generar el XML de facturación'
        };
    }
    const token = await getTokenSunat(clientId, clientSecret);

    if (!token) return { ok: false, msg: 'No se pudo obtener el token de la sunat' };
}