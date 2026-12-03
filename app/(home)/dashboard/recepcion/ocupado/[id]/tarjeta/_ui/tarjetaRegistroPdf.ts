import * as pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { TDocumentDefinitions } from "pdfmake/interfaces";

// Ensure vfs fonts are registered on pdfMake instance
if (pdfFonts && (pdfFonts as any).pdfMake && (pdfFonts as any).pdfMake.vfs) {
    (pdfMake as any).vfs = (pdfFonts as any).pdfMake.vfs;
} else if (pdfFonts && (pdfFonts as any).vfs) {
    (pdfMake as any).vfs = (pdfFonts as any).vfs;
}

export interface GuestCardData {
    // Guest info
    nombreCompleto?: string | null;
    numeroDocumento?: string | null;
    tipoDocumentoNombre?: string | null;
    direccion?: string | null;
    telefono?: string | null;
    email?: string | null;
    pais?: string | null;
    ciudad?: string | null;
    edad?: string | null;
    sexo?: "M" | "F" | "O" | null;
    medioTransporte1?: string | null;
    medioTransporte2?: string | null;
    procedencia?: string | null;
    destino?: string | null;
    nacionalidad?: string | null;
    fechaLugarNacimiento?: string | null;
    estadoCivil?: string | null;
    profesion?: string | null;
    motivoViaje?: "turismo" | "negocios" | "otros" | "" | null;
    formaPago?: string | null;
    formaPagoNombre?: string | null;
    facturarA?: string | null;
    facturarRuc?: string | null;
    tipoFacturacion?: "solo_alojamiento" | "solo_consumo" | "alojamiento_consumo" | "" | null;
    tarjetaCreditoNumero?: string | null;
    contactoEmergencia?: string | null;
    // Stay info
    fechaEntrada?: Date | string | null;
    fechaSalida?: Date | string | null;
    horaEntrada?: string | null;
    precioAcordado?: number | string | null;
    numeroHabitacion?: string | number | null;
    tipoHabitacion?: string | null;
    numeroFolio?: string | null;
    // Hotel / Empresa info
    empresaNombre?: string | null;
    empresaRazonSocial?: string | null;
    empresaSlogan?: string | null;
    empresaDireccion?: string | null;
    empresaTelefono?: string | null;
    empresaCelular?: string | null;
    empresaEmail?: string | null;
    empresaRuc?: string | null;
    empresaImagen?: string | null;
}

function formatDatePE(dateInput: Date | string | null | undefined): string {
    if (!dateInput) return "";
    if (typeof dateInput === "string") {
        if (dateInput.match(/^\d{4}-\d{2}-\d{2}$/)) {
            const [y, m, d] = dateInput.split("-");
            return `${d}/${m}/${y}`;
        }
        const d = new Date(dateInput);
        if (!isNaN(d.getTime())) {
            return d.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" });
        }
        return dateInput;
    }
    if (dateInput instanceof Date && !isNaN(dateInput.getTime())) {
        return dateInput.toLocaleDateString("es-PE", { day: "2-digit", month: "2-digit", year: "numeric" });
    }
    return String(dateInput);
}

export function buildDocDefinition(data: GuestCardData): TDocumentDefinitions {
    const primaryColor = "#002060";
    const redColor = "#d32f2f";

    // Format Dates safely
    const fechaEntradaStr = formatDatePE(data.fechaEntrada);
    const fechaSalidaStr = formatDatePE(data.fechaSalida);

    let horaEntradaStr = data.horaEntrada || "";
    if (!horaEntradaStr && data.fechaEntrada) {
        const d = new Date(data.fechaEntrada);
        if (!isNaN(d.getTime())) {
            horaEntradaStr = d.toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit", hour12: true });
        }
    }

    // Document types
    const docTipo = (data.tipoDocumentoNombre || "")
        .trim()
        .toUpperCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
    const isDNI = docTipo.includes("DNI") || docTipo.includes("D.N.I") || docTipo.includes("NACIONAL");
    const isRUC = docTipo.includes("RUC") || docTipo.includes("R.U.C");
    const isPASS = docTipo.includes("PAS") || docTipo.includes("PASAPORTE") || docTipo.includes("PASSPORT");
    const isCE =
        !isDNI &&
        !isRUC &&
        !isPASS &&
        (docTipo.includes("EXTRANG") ||
            docTipo.includes("EXTRANJ") ||
            docTipo === "CE" ||
            docTipo === "C.E." ||
            docTipo.includes("CARNET"));
    const isOtherDoc = Boolean(docTipo && !isDNI && !isRUC && !isPASS && !isCE);

    const tipoHabStr = (data.tipoHabitacion || "").toLowerCase();
    const isSimple = tipoHabStr.includes("simple");
    const isDoble = tipoHabStr.includes("doble") || tipoHabStr.includes("matrimonial") || tipoHabStr.includes("twin");

    const numericPrice = data.precioAcordado != null ? Number(data.precioAcordado) : NaN;
    const precioStr = !isNaN(numericPrice) ? `S/ ${numericPrice.toFixed(2)}` : "";

    // Payment method resolution
    const paymentText = (data.formaPagoNombre || data.formaPago || "").trim();
    const pLower = paymentText.toLowerCase();

    const isEfectivo = pLower === "efectivo" || pLower.includes("efectivo") || pLower.includes("cash");
    const isYape = pLower.includes("yape");
    const isPlin = pLower.includes("plin");
    const isDeposito = pLower.includes("deposito") || pLower.includes("depósito") || pLower.includes("transferencia");
    const isTarjeta =
        pLower.includes("tarjeta") ||
        pLower.includes("credito") ||
        pLower.includes("crédito") ||
        pLower.includes("debito") ||
        pLower.includes("débito") ||
        pLower.includes("visa") ||
        pLower.includes("mastercard") ||
        pLower.includes("diners") ||
        pLower.includes("credibank") ||
        pLower.includes("conticard") ||
        pLower.includes("card");
    const isOther = Boolean(paymentText && !isEfectivo && !isTarjeta && !isYape && !isPlin && !isDeposito);

    const docDef: any = {
        pageSize: "A4",
        pageMargins: [25, 20, 25, 20],
        content: [
            // 1. HEADER (Logo/Hotel Info Left, Card Title/Folio Right)
            {
                table: {
                    widths: ["58%", "42%"],
                    body: [
                        [
                            {
                                stack: [
                                    data.empresaImagen && data.empresaImagen.startsWith("data:image/")
                                        ? {
                                            image: data.empresaImagen,
                                            fit: [90, 45],
                                            alignment: "center",
                                            margin: [0, 0, 0, 3]
                                        }
                                        : { text: "★  ★  ★", fontSize: 10, color: primaryColor, bold: true, alignment: "center" },
                                    { text: data.empresaNombre || 'HOTEL "SOL DEL ORIENTE"', fontSize: 12.5, bold: true, color: primaryColor, alignment: "center" },
                                    { text: data.empresaRazonSocial || "SOL DEL CUSCO PERÚ S.R.L.", fontSize: 9, bold: true, color: primaryColor, alignment: "center" },
                                    { text: `"${data.empresaSlogan || 'Disfrute la Excelencia de Nuestro Servicio'}"`, fontSize: 8.5, italic: true, bold: true, color: primaryColor, alignment: "center", margin: [0, 1, 0, 1] },
                                    { text: data.empresaDireccion ? `${data.empresaDireccion} - TELF.: ${data.empresaTelefono || '084 233990'}` : "AV. TULLUMAYO N° 872 - CUSCO - TELF.: 084 233990 CEL. 961 017164", fontSize: 7, color: primaryColor, alignment: "center" },
                                    { text: `E-mail: ${data.empresaEmail || "hsolorientecusco@gmail.com"}   RUC. ${data.empresaRuc || "20564517659"}`, fontSize: 7, color: primaryColor, alignment: "center" }
                                ]
                            },
                            {
                                stack: [
                                    { text: "TARJETA DE REGISTRO\nDE HUESPEDES", fontSize: 11, bold: true, color: primaryColor, alignment: "center" },
                                    { text: "(Favor Letra de Imprenta)", fontSize: 7.5, italic: true, color: primaryColor, alignment: "center", margin: [0, 1, 0, 1] },
                                    { text: `Nº  ${data.numeroFolio || "000005"}`, fontSize: 14, bold: true, color: redColor, alignment: "center", margin: [0, 2, 0, 2] },
                                    { text: "PASSANGER REGISTRATION CARD", fontSize: 9, bold: true, color: primaryColor, alignment: "center" },
                                    { text: "(Please Print)", fontSize: 7.5, italic: true, color: primaryColor, alignment: "center" }
                                ]
                            }
                        ]
                    ]
                },
                layout: "noBorders"
            },
            { text: "", margin: [0, 3] },

            // 2. MAIN REGISTRATION TABLE GRID
            {
                table: {
                    widths: ["33%", "17%", "25%", "25%"],
                    body: [
                        // ROW 1: NOMBRE | EDAD | LLEGADA / SALIDA
                        [
                            {
                                stack: [
                                    { text: "NOMBRE:", fontSize: 7, bold: true, color: primaryColor },
                                    { text: "NAME:", fontSize: 6.5, color: primaryColor },
                                    { text: data.nombreCompleto || "", fontSize: 8.5, bold: true, color: "#000", margin: [0, 1, 0, 0] }
                                ]
                            },
                            {
                                stack: [
                                    { text: "EDAD:", fontSize: 7, bold: true, color: primaryColor },
                                    { text: "AGE:", fontSize: 6.5, color: primaryColor },
                                    { text: data.edad || "", fontSize: 8, color: "#000", margin: [0, 1, 0, 0] }
                                ]
                            },
                            {
                                colSpan: 2,
                                table: {
                                    widths: ["50%", "50%"],
                                    body: [
                                        [
                                            {
                                                stack: [
                                                    { text: "LLEGADA / ARRIVAL", fontSize: 6.5, bold: true, color: primaryColor, alignment: "center" },
                                                    { text: `HORA / TIME: ${horaEntradaStr}`, fontSize: 6, color: primaryColor },
                                                    { text: `FECHA / DATE: ${fechaEntradaStr}`, fontSize: 6, color: primaryColor }
                                                ]
                                            },
                                            {
                                                stack: [
                                                    { text: "SALIDA / DEPARTURE", fontSize: 6.5, bold: true, color: primaryColor, alignment: "center" },
                                                    { text: "HORA / TIME: 10:00 AM", fontSize: 6, color: primaryColor },
                                                    { text: `FECHA / DATE: ${fechaSalidaStr}`, fontSize: 6, color: primaryColor }
                                                ]
                                            }
                                        ]
                                    ]
                                },
                                layout: {
                                    hLineWidth: () => 0,
                                    vLineWidth: (i: number) => (i === 1 ? 0.5 : 0),
                                    vLineColor: () => primaryColor
                                }
                            },
                            {}
                        ],
                        // ROW 2: DOMICILIO | SEXO | MEDIO TRANSP
                        [
                            {
                                stack: [
                                    { text: "DOMICILIO:", fontSize: 7, bold: true, color: primaryColor },
                                    { text: "HOME-ADDRESS:", fontSize: 6.5, color: primaryColor },
                                    { text: data.direccion || "", fontSize: 8, color: "#000", margin: [0, 1, 0, 0] }
                                ]
                            },
                            {
                                stack: [
                                    { text: "SEXO:", fontSize: 7, bold: true, color: primaryColor },
                                    {
                                        text: `M [ ${(data.sexo || "").toUpperCase() === "M" ? "X" : " "} ]  F [ ${(data.sexo || "").toUpperCase() === "F" ? "X" : " "} ]  O [ ${(data.sexo || "").toUpperCase() === "O" || (data.sexo || "").toLowerCase().startsWith("otro") ? "X" : " "} ]`,
                                        fontSize: 6.5,
                                        bold: true,
                                        color: primaryColor,
                                        margin: [0, 3, 0, 0]
                                    }
                                ]
                            },
                            {
                                stack: [
                                    { text: "MEDIO TRANSP:", fontSize: 6.5, bold: true, color: primaryColor },
                                    { text: "TRANSP:", fontSize: 6, color: primaryColor },
                                    { text: data.medioTransporte1 || "", fontSize: 7.5, color: "#000" }
                                ]
                            },
                            {
                                stack: [
                                    { text: "MEDIO TRANSP:", fontSize: 6.5, bold: true, color: primaryColor },
                                    { text: "TRANSP:", fontSize: 6, color: primaryColor },
                                    { text: data.medioTransporte2 || "", fontSize: 7.5, color: "#000" }
                                ]
                            }
                        ],
                        // ROW 3: CIUDAD | PAIS | DOC | PROCEDENCIA | DESTINO
                        [
                            {
                                colSpan: 4,
                                table: {
                                    widths: ["22%", "22%", "16%", "20%", "20%"],
                                    body: [
                                        [
                                            {
                                                stack: [
                                                    { text: "CIUDAD / CITY:", fontSize: 6.5, bold: true, color: primaryColor },
                                                    { text: data.ciudad || "", fontSize: 7.5, color: "#000" }
                                                ]
                                            },
                                            {
                                                stack: [
                                                    { text: "PAIS / COUNTRY:", fontSize: 6.5, bold: true, color: primaryColor },
                                                    { text: data.pais || "", fontSize: 7.5, color: "#000" }
                                                ]
                                            },
                                            {
                                                stack: [
                                                    { text: `D.N.I.  [ ${isDNI ? "X" : " "} ]`, fontSize: 6, color: primaryColor },
                                                    { text: `RUC     [ ${isRUC ? "X" : " "} ]`, fontSize: 6, color: primaryColor },
                                                    { text: `PASS    [ ${isPASS ? "X" : " "} ]`, fontSize: 6, color: primaryColor },
                                                    ...(isCE
                                                        ? [{ text: "C.E.    [ X ]", fontSize: 6, color: primaryColor }]
                                                        : isOtherDoc
                                                            ? [{ text: `${docTipo.slice(0, 10)} [ X ]`, fontSize: 6, color: primaryColor }]
                                                            : []),
                                                    { text: data.numeroDocumento || "", fontSize: 6.5, bold: true, color: "#000" }
                                                ]
                                            },
                                            {
                                                stack: [
                                                    { text: "PROCEDENCIA:", fontSize: 6.5, bold: true, color: primaryColor },
                                                    { text: "COMING FROM:", fontSize: 6, color: primaryColor },
                                                    { text: data.procedencia || "", fontSize: 7, color: "#000" }
                                                ]
                                            },
                                            {
                                                stack: [
                                                    { text: "DESTINO:", fontSize: 6.5, bold: true, color: primaryColor },
                                                    { text: "GOING TO:", fontSize: 6, color: primaryColor },
                                                    { text: data.destino || "", fontSize: 7, color: "#000" }
                                                ]
                                            }
                                        ]
                                    ]
                                },
                                layout: {
                                    hLineWidth: () => 0,
                                    vLineWidth: (i: number) => (i > 0 ? 0.5 : 0),
                                    vLineColor: () => primaryColor
                                }
                            },
                            {}, {}, {}
                        ],
                        // ROW 4: NACIONALIDAD & PROFESION (LEFT) / CANCELADA CON (RIGHT)
                        [
                            {
                                colSpan: 2,
                                stack: [
                                    { text: `NACIONALIDAD / NATIONALITE: ${data.nacionalidad || data.pais || ""}`, fontSize: 7, bold: true, color: primaryColor, margin: [0, 1] },
                                    { text: `FECHA Y LUGAR DE NACIMIENTO / DATE OF BIRTH: ${data.fechaLugarNacimiento || ""}`, fontSize: 7, bold: true, color: primaryColor, margin: [0, 1] },
                                    { text: `ESTADO CIVIL / MARITAL STATUS: ${data.estadoCivil || ""}`, fontSize: 7, bold: true, color: primaryColor, margin: [0, 1] },
                                    { text: `PROFESION / PROFESSION: ${data.profesion || ""}`, fontSize: 7, bold: true, color: primaryColor, margin: [0, 1] },
                                    { text: "", margin: [0, 2] },
                                    { text: "MOTIVOS DEL VIAJE:", fontSize: 7, bold: true, color: primaryColor },
                                    {
                                        text: `[ ${data.motivoViaje === "turismo" ? "X" : " "} ] TURISMO / TOURISM   [ ${data.motivoViaje === "negocios" ? "X" : " "} ] NEGOCIOS / BUSINESS   [ ${data.motivoViaje === "otros" ? "X" : " "} ] OTROS / OTHERS`,
                                        fontSize: 6.5, color: primaryColor, margin: [0, 2, 0, 2]
                                    }
                                ]
                            },
                            {},
                            {
                                colSpan: 2,
                                stack: [
                                    { text: "AL SALIR MI CUENTA SERA CANCELADA CON", fontSize: 7, bold: true, color: primaryColor, alignment: "center" },
                                    { text: "ON CHECKING OUT MY ACCOUNT WILL BE SETTLED BY", fontSize: 6, bold: true, color: primaryColor, alignment: "center", margin: [0, 0, 0, 2] },
                                    {
                                        table: {
                                            widths: ["50%", "50%"],
                                            body: [
                                                [
                                                    { text: `[ ${isEfectivo ? "X" : " "} ]  EFECTIVO / CASH`, fontSize: 6.5, bold: isEfectivo, color: primaryColor, margin: [4, 1.5] },
                                                    { text: `[ ${isTarjeta ? "X" : " "} ]  TARJETA (CRÉDITO/DÉBITO)`, fontSize: 6.5, bold: isTarjeta, color: primaryColor, margin: [4, 1.5] }
                                                ],
                                                [
                                                    { text: `[ ${isYape ? "X" : " "} ]  YAPE`, fontSize: 6.5, bold: isYape, color: primaryColor, margin: [4, 1.5] },
                                                    { text: `[ ${isPlin ? "X" : " "} ]  PLIN`, fontSize: 6.5, bold: isPlin, color: primaryColor, margin: [4, 1.5] }
                                                ],
                                                [
                                                    { text: `[ ${isDeposito ? "X" : " "} ]  DEPÓSITO / TRANSFERENCIA`, fontSize: 6.5, bold: isDeposito, color: primaryColor, margin: [4, 1.5] },
                                                    { text: `[ ${isOther ? "X" : " "} ]  OTRO${isOther ? `: ${paymentText.toUpperCase()}` : ""}`, fontSize: 6.5, bold: isOther, color: primaryColor, margin: [4, 1.5] }
                                                ]
                                            ]
                                        },
                                        layout: "noBorders",
                                        margin: [4, 0, 0, 0]
                                    }
                                ]
                            },
                            {}
                        ],
                        // ROW 5: FAVOR FACTURAR A (LEFT) / HABITACION (RIGHT)
                        [
                            {
                                colSpan: 2,
                                stack: [
                                    { text: `FAVOR FACTURAR A: ${data.facturarA || ""}`, fontSize: 7, bold: true, color: primaryColor },
                                    { text: `PLEASE INVOICE TO`, fontSize: 6, color: primaryColor },
                                    { text: `RUC Nº ${data.facturarRuc || ""}`, fontSize: 7, bold: true, color: primaryColor, margin: [0, 1, 0, 2] },
                                    { text: `[ ${data.tipoFacturacion === "solo_alojamiento" ? "X" : " "} ] SOLO ALOJAMIENTO / ONLY ROOM`, fontSize: 6.5, color: primaryColor },
                                    { text: `[ ${data.tipoFacturacion === "solo_consumo" ? "X" : " "} ] SOLO CONSUMO / ONLY CONSUMPTION`, fontSize: 6.5, color: primaryColor },
                                    { text: `[ ${data.tipoFacturacion === "alojamiento_consumo" ? "X" : " "} ] ALOJAMIENTO/CONSUMO / ROOM/CONSUMPTION`, fontSize: 6.5, color: primaryColor }
                                ]
                            },
                            {},
                            {
                                colSpan: 2,
                                stack: [
                                    { text: `HABIT. / ROOM: ${data.numeroHabitacion || ""}`, fontSize: 8, bold: true, color: primaryColor },
                                    { text: "", margin: [0, 2] },
                                    { text: `[ ${isSimple ? "X" : " "} ] SIMPLE`, fontSize: 7, color: primaryColor, margin: [10, 1] },
                                    { text: `[ ${isDoble ? "X" : " "} ] DOBLE`, fontSize: 7, color: primaryColor, margin: [10, 1] }
                                ]
                            },
                            {}
                        ],
                        // ROW 6: FIRMAS / TARIFAS
                        [
                            {
                                stack: [
                                    { text: "", margin: [0, 10] },
                                    { text: "____________________________________", fontSize: 6.5, color: primaryColor, alignment: "center" },
                                    { text: "SIGNATURE / FIRMA DEL TURISTA", fontSize: 6.5, bold: true, color: primaryColor, alignment: "center" }
                                ]
                            },
                            {
                                stack: [
                                    { text: "", margin: [0, 10] },
                                    { text: "________________________", fontSize: 6.5, color: primaryColor, alignment: "center" },
                                    { text: "RECEPCION", fontSize: 6.5, bold: true, color: primaryColor, alignment: "center" }
                                ]
                            },
                            {
                                colSpan: 2,
                                stack: [
                                    { text: "TARIFAS/", fontSize: 7.5, bold: true, color: primaryColor },
                                    { text: precioStr, fontSize: 8.5, bold: true, color: "#000", margin: [0, 3, 0, 0] }
                                ]
                            },
                            {}
                        ],
                        // ROW 7: EMERGENCIA & TARJETA DE CREDITO
                        [
                            {
                                colSpan: 2,
                                stack: [
                                    { text: "EN CASO DE EMERGENCIA:", fontSize: 7, bold: true, color: primaryColor },
                                    { text: "IN CASE OF EMERGENCY CALL TO:", fontSize: 6, color: primaryColor },
                                    { text: data.contactoEmergencia || data.telefono || "", fontSize: 7.5, color: "#000", margin: [0, 1, 0, 0] }
                                ]
                            },
                            {},
                            {
                                colSpan: 2,
                                stack: [
                                    { text: "TARJETA DE CREDITO Nº / CREDIT CARD Nº:", fontSize: 7, bold: true, color: primaryColor },
                                    { text: data.tarjetaCreditoNumero || "", fontSize: 7.5, color: "#000", margin: [0, 2, 0, 0] }
                                ]
                            },
                            {}
                        ]
                    ]
                },
                layout: {
                    hLineWidth: () => 0.75,
                    vLineWidth: () => 0.75,
                    hLineColor: () => primaryColor,
                    vLineColor: () => primaryColor
                }
            },

            // 3. FOLIO SUBHEADER BAR
            {
                text: "F.I. 26 - 06 2026 DEL 001 AL 1000",
                fontSize: 7,
                bold: true,
                color: primaryColor,
                alignment: "right",
                margin: [0, 3, 0, 4]
            },

            // 4. IMPORTANT INFORMATION (CONDICIONES Y NORMATIVAS)
            {
                stack: [
                    {
                        text: "Important information / informacion de consideración",
                        fontSize: 9,
                        bold: true,
                        color: primaryColor,
                        alignment: "center",
                        margin: [0, 0, 0, 3]
                    },
                    {
                        text: "Hereby Iacknowledge my compromise top ay all the expenses during my stay in the hotel, and being responsible for damage caused to the property of the hotel or by losin the room key.\nQueda constancia de esta tarjeta de registro, mi compromiso de pagar todos los gtastos durante mi estancia en el hotel, siendo responsable de los daños causados a la propiedad o por perder la llave de la habitación",
                        fontSize: 6,
                        color: primaryColor,
                        margin: [0, 1.5]
                    },
                    {
                        text: "The check-in is at 11:00 AM. and the check -out is at 10:00 AM. The hotel reserve the right to charge the rate if exceed the hour of the check- out.\nEl ingreso es a las 11:00 AM. y la salida es a las 10:00 AM. del dia siguiente . El hotel se reserva el derecho de cargar automáticamente una noche.",
                        fontSize: 6,
                        color: primaryColor,
                        margin: [0, 1.5]
                    },
                    {
                        text: "It is forbidden ti smoke in the rooms, make noises, introduce animals and others afecting the stay of guets.\nEsta prohibido fumar en las habitaciones, realizar ruidos molestos, introducir animales y otros que me afecten en la estadia",
                        fontSize: 6,
                        color: primaryColor,
                        margin: [0, 1.5]
                    },
                    {
                        text: "The hotel es not responsible for any onject valuable or money, which is not declared, registered shown and kept in the reception safe box.\nEl hotel no se responsabiliza por la perdida de objetos de valor; dinero o joyas de los huéspedes los cuales no hayan sido primero declarados, demostrandos y luego dejando en la caja de seguridad del hotel en recepción.",
                        fontSize: 6,
                        color: primaryColor,
                        margin: [0, 1.5]
                    },
                    {
                        text: "The guest must use the rooms only for the fate that geve the hotel, type of rooms, single, double, twin, etc. If you exceed, the hotel reserve the right to charge the rate.\nEl huésped debe usar la habitación solo para el destino del tipo de habitación que solicito (Simple, doble, matrimonial, triple, etc.) El exceso sera cargado a su cuenta.",
                        fontSize: 6,
                        color: primaryColor,
                        margin: [0, 1.5]
                    }
                ]
            }
        ]
    };

    return docDef as TDocumentDefinitions;
}

export const generateTarjetaPdfBase64 = async (data: GuestCardData): Promise<string> => {
    // Clone data to avoid mutating original
    const cardData = { ...data };

    if (cardData.empresaImagen) {
        if (
            cardData.empresaImagen.startsWith("http://") ||
            cardData.empresaImagen.startsWith("https://") ||
            cardData.empresaImagen.startsWith("/")
        ) {
            try {
                const { urlToBase64 } = await import("@/lib/Conversiones");
                const fullUrl = cardData.empresaImagen.startsWith("/")
                    ? (typeof window !== "undefined" ? window.location.origin : "") + cardData.empresaImagen
                    : cardData.empresaImagen;
                const b64 = await urlToBase64(fullUrl);
                if (b64 && typeof b64 === "string" && b64.startsWith("data:image")) {
                    cardData.empresaImagen = b64;
                } else {
                    cardData.empresaImagen = null;
                }
            } catch (error) {
                console.error("Error al convertir logo a base64:", error);
                cardData.empresaImagen = null;
            }
        } else if (!cardData.empresaImagen.startsWith("data:image/")) {
            cardData.empresaImagen = null;
        }
    }

    return new Promise((resolve, reject) => {
        try {
            const docDefinition = buildDocDefinition(cardData);
            const pdfGenerator = pdfMake.createPdf(docDefinition);
            pdfGenerator.getBase64((base64) => {
                resolve(base64);
            });
        } catch (error) {
            reject(error);
        }
    });
};

export const printTarjetaPdf = async (data: GuestCardData): Promise<void> => {
    const { default: printJS } = await import("print-js");
    const base64 = await generateTarjetaPdfBase64(data);
    printJS({
        printable: base64,
        type: "pdf",
        base64: true
    });
};
