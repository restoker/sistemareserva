import { NextResponse } from 'next/server';
import Tesseract from 'tesseract.js';
import sharp from 'sharp';
// import db from '@/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// ============================================================================
// TIPOS E INTERFACES
// ============================================================================

export type TipoDocumentoDetectado = 'DNI' | 'Pasaporte' | 'Carnet de Extranjeria' | 'Otro';

export interface MRZResult {
    rawLines: string[];
    format: 'TD1' | 'TD3' | 'UNKNOWN';
    documentCode?: string;
    issuingState?: string;
    documentNumber?: string;
    nationality?: string;
    birthDate?: string;
    gender?: 'M' | 'F' | null;
    expiryDate?: string;
    surnames?: string;
    givenNames?: string;
    fullName?: string;
}

export interface ParsedDocumentData {
    tipoDocumento: TipoDocumentoDetectado;
    tipoDocumentoId?: string | null;
    numeroDocumento: string | null;
    nombres: string | null;
    apellidos: string | null;
    nombreCompleto: string | null;
    genero: 'M' | 'F' | null;
    fechaNacimiento: string | null; // Formato YYYY-MM-DD
    edad: number | null;
    fechaEmision: string | null;    // Formato YYYY-MM-DD
    fechaCaducidad: string | null;  // Formato YYYY-MM-DD
    nacionalidad: string | null;
    pais: string | null;
    paisId?: string | null;
    direccion: string | null;
    estadoCivil: string | null;
    ubigeo: string | null;
    mrz?: MRZResult | null;
}

// ============================================================================
// DICCIONARIOS Y TABLAS DE CORRESPONDENCIA ISO
// ============================================================================

const ISO_COUNTRY_MAP: Record<string, { nombre: string; id: string }> = {
    PER: { nombre: 'Peru', id: 'PE' },
    USA: { nombre: 'United States', id: 'US' },
    ESP: { nombre: 'Spain', id: 'ES' },
    ARG: { nombre: 'Argentina', id: 'AR' },
    BOL: { nombre: 'Bolivia', id: 'BO' },
    BRA: { nombre: 'Brazil', id: 'BR' },
    CHL: { nombre: 'Chile', id: 'CL' },
    COL: { nombre: 'Colombia', id: 'CO' },
    ECU: { nombre: 'Ecuador', id: 'EC' },
    FRA: { nombre: 'France', id: 'FR' },
    DEU: { nombre: 'Germany', id: 'DE' },
    ITA: { nombre: 'Italy', id: 'IT' },
    MEX: { nombre: 'Mexico', id: 'MX' },
    PAN: { nombre: 'Panama', id: 'PA' },
    PRY: { nombre: 'Paraguay', id: 'PY' },
    URY: { nombre: 'Uruguay', id: 'UY' },
    VEN: { nombre: 'Venezuela', id: 'VE' },
    CAN: { nombre: 'Canada', id: 'CA' },
    GBR: { nombre: 'United Kingdom', id: 'GB' },
    CHN: { nombre: 'China', id: 'CN' },
    JPN: { nombre: 'Japan', id: 'JP' },
    CHE: { nombre: 'Switzerland', id: 'CH' },
    AUS: { nombre: 'Australia', id: 'AU' },
    NZL: { nombre: 'New Zealand', id: 'NZ' },
    NLD: { nombre: 'Netherlands', id: 'NL' },
    BEL: { nombre: 'Belgium', id: 'BE' },
    PRT: { nombre: 'Portugal', id: 'PT' },
    SWE: { nombre: 'Sweden', id: 'SE' },
    NOR: { nombre: 'Norway', id: 'NO' },
};

const MESES_MAP: Record<string, string> = {
    ENE: '01', JAN: '01', ENERO: '01', JANUARY: '01',
    FEB: '02', FEBRERO: '02', FEBRUARY: '02',
    MAR: '03', MARZO: '03', MARCH: '03',
    ABR: '04', APR: '04', ABRIL: '04', APRIL: '04',
    MAY: '05', MAYO: '05',
    JUN: '06', JUNIO: '06', JUNE: '06',
    JUL: '07', JULIO: '07', JULY: '07',
    AGO: '08', AUG: '08', AGOSTO: '08', AUGUST: '08',
    SET: '09', SEP: '09', SEPT: '09', SEPTIEMBRE: '09', SEPTEMBER: '09',
    OCT: '10', OCTUBRE: '10', OCTOBER: '10',
    NOV: '11', NOVIEMBRE: '11', NOVEMBER: '11',
    DIC: '12', DEC: '12', DICIEMBRE: '12', DECEMBER: '12',
};

// ============================================================================
// FUNCIONES AUXILIARES DE FORMATEO Y CÁLCULO
// ============================================================================

function sanitizeText(text: string): string {
    return text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
}

export function calculateAge(birthDateStr?: string | null): number | null {
    if (!birthDateStr) return null;
    const parts = birthDateStr.split('-');
    if (parts.length !== 3) return null;
    const year = parseInt(parts[0] || '', 10);
    const month = parseInt(parts[1] || '', 10) - 1;
    const day = parseInt(parts[2] || '', 10);

    const birth = new Date(year, month, day);
    if (isNaN(birth.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const m = today.getMonth() - birth.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
        age--;
    }
    return age >= 0 && age <= 125 ? age : null;
}

export function normalizeDate(rawDate?: string | null): string | null {
    if (!rawDate) return null;
    const cleaned = rawDate.trim().toUpperCase();

    // Formato con mes en texto: 15 AGO 1995 o 15-AGO-1995 o 15/AUG/1995
    const textMonthMatch = cleaned.match(/(\b\d{1,2})[\s/-]+([A-Z]{3,10})[\s/-]+(\d{4}|\d{2})\b/);
    if (textMonthMatch) {
        const day = (textMonthMatch[1] || '').padStart(2, '0');
        const monthWord = textMonthMatch[2] || '';
        let year = textMonthMatch[3] || '';
        if (year.length === 2) {
            year = parseInt(year, 10) > 30 ? `19${year}` : `20${year}`;
        }
        const matchedPrefix = Object.keys(MESES_MAP).find((k) => monthWord.startsWith(k));
        const monthNum = MESES_MAP[monthWord] || (matchedPrefix ? MESES_MAP[matchedPrefix] : null);
        if (monthNum) {
            return `${year}-${monthNum}-${day}`;
        }
    }

    // Formato numérico: DD/MM/YYYY o DD-MM-YYYY o DD.MM.YYYY o DD MM YYYY
    const numericMatch = cleaned.match(/(\b\d{1,2})[./\s-](\d{1,2})[./\s-](\d{4})\b/);
    if (numericMatch) {
        const day = (numericMatch[1] || '').padStart(2, '0');
        const month = (numericMatch[2] || '').padStart(2, '0');
        const year = numericMatch[3] || '';
        if (parseInt(month, 10) >= 1 && parseInt(month, 10) <= 12 && parseInt(day, 10) >= 1 && parseInt(day, 10) <= 31) {
            return `${year}-${month}-${day}`;
        }
    }

    // Formato YYYY/MM/DD
    const isoMatch = cleaned.match(/(\b\d{4})[./\s-](\d{1,2})[./\s-](\d{1,2})\b/);
    if (isoMatch) {
        const year = isoMatch[1] || '';
        const month = (isoMatch[2] || '').padStart(2, '0');
        const day = (isoMatch[3] || '').padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    return null;
}

export function parseMRZDate(yymmdd?: string | null, isExpiry: boolean = false): string | null {
    if (!yymmdd || yymmdd.length !== 6 || !/^\d{6}$/.test(yymmdd)) return null;
    const yy = parseInt(yymmdd.substring(0, 2), 10);
    const mm = yymmdd.substring(2, 4);
    const dd = yymmdd.substring(4, 6);

    const mmNum = parseInt(mm, 10);
    const ddNum = parseInt(dd, 10);
    if (mmNum < 1 || mmNum > 12 || ddNum < 1 || ddNum > 31) return null;

    const currentYear = new Date().getFullYear();
    const currentCentury = Math.floor(currentYear / 100) * 100;
    const currentTwoDigitYear = currentYear % 100;

    let fullYear: number;
    if (isExpiry) {
        fullYear = currentCentury + yy;
    } else {
        // Para fecha de nacimiento: si los dos dígitos son mayores que el año actual + 2, asumimos siglo XX (1900s)
        if (yy > currentTwoDigitYear + 2) {
            fullYear = currentCentury - 100 + yy;
        } else {
            fullYear = currentCentury + yy;
        }
    }

    return `${fullYear}-${mm}-${dd}`;
}

function extractTextForLabels(lines: string[], labelKeywords: string[]): string | null {
    for (let i = 0; i < lines.length; i++) {
        const line = (lines[i] || '').trim();
        const upper = line.toUpperCase();
        for (const kw of labelKeywords) {
            if (upper.includes(kw)) {
                // Si la línea contiene dos puntos ':', tomar lo que está después
                const colonIdx = line.indexOf(':');
                if (colonIdx !== -1) {
                    const val = line.substring(colonIdx + 1).trim();
                    if (val.length > 0) return val;
                }
                // Si el valor está en la siguiente línea (y no es otra etiqueta)
                const nextLine = (lines[i + 1] || '').trim();
                if (nextLine && !nextLine.includes(':') && !labelKeywords.some((k) => nextLine.toUpperCase().includes(k))) {
                    return nextLine;
                }
            }
        }
    }
    return null;
}

function extractDateForLabels(lines: string[], labelKeywords: string[]): string | null {
    for (const line of lines) {
        const upper = (line || '').toUpperCase();
        if (labelKeywords.some((kw) => upper.includes(kw))) {
            const date = normalizeDate(line);
            if (date) return date;
        }
    }
    return null;
}

// ============================================================================
// PARSER MRZ (Machine Readable Zone - Estándar ICAO Doc 9303)
// ============================================================================

export function extractMRZ(lines: string[]): MRZResult | null {
    // Normalizar líneas candidatas a MRZ
    const cleanedLines = lines
        .map((l) =>
            l
                .replace(/\s+/g, '')
                .replace(/[««]/g, '<')
                .replace(/[({[]/g, '<')
                .replace(/[)}\]]/g, '<')
                .toUpperCase()
        )
        .filter((l) => l.includes('<') && l.length >= 22);

    // 1. Intentar detectar formato TD3 (Pasaportes - 2 líneas de ~44 caracteres)
    const td3Lines = cleanedLines.filter((l) => l.length >= 35 && l.length <= 50);
    for (let i = 0; i < td3Lines.length; i++) {
        const line1 = td3Lines[i] || '';
        if (line1.startsWith('P<') || line1.startsWith('P') || line1.startsWith('PAS<')) {
            const line2 = td3Lines[i + 1] || cleanedLines.find((l, idx) => idx > i && l.length >= 35 && /\d/.test(l));
            if (line2) {
                // Line 1: P<ISSLASTNAME<<FIRSTNAME<<<<<
                const issuingState = line1.substring(2, 5).replace(/</g, '').trim();
                const namePart = line1.substring(5);
                const nameSegments = namePart.split('<<');
                const surnames = (nameSegments[0] || '').replace(/</g, ' ').trim();
                const givenNames = (nameSegments[1] || '').replace(/</g, ' ').trim();

                // Line 2: DOCNUMBER(9) + CHK(1) + NAT(3) + DOB(6) + CHK(1) + SEX(1) + EXP(6) + CHK(1)
                const paddedLine2 = line2.padEnd(44, '<');
                const docNumRaw = paddedLine2.substring(0, 9).replace(/</g, '').trim();
                const nationality = paddedLine2.substring(10, 13).replace(/</g, '').trim();
                const dobRaw = paddedLine2.substring(13, 19).replace(/O/g, '0');
                const sexChar = paddedLine2.charAt(20);
                const expRaw = paddedLine2.substring(21, 27).replace(/O/g, '0');

                const gender = sexChar === 'M' ? 'M' : sexChar === 'F' ? 'F' : null;
                const birthDate = parseMRZDate(dobRaw, false);
                const expiryDate = parseMRZDate(expRaw, true);

                return {
                    rawLines: [line1, line2],
                    format: 'TD3',
                    documentCode: 'P',
                    issuingState,
                    documentNumber: docNumRaw,
                    nationality: nationality || issuingState,
                    birthDate: birthDate || undefined,
                    gender,
                    expiryDate: expiryDate || undefined,
                    surnames: surnames || undefined,
                    givenNames: givenNames || undefined,
                    fullName: [givenNames, surnames].filter(Boolean).join(' ') || undefined,
                };
            }
        }
    }

    // 2. Intentar detectar formato TD1 (DNI Electrónico / Tarjetas ID - 3 líneas de ~30 caracteres)
    const td1Lines = cleanedLines.filter((l) => l.length >= 24 && l.length <= 44);
    if (td1Lines.length >= 3) {
        for (let i = 0; i <= td1Lines.length - 3; i++) {
            const l1 = td1Lines[i] || '';
            const l2 = td1Lines[i + 1] || '';
            const l3 = td1Lines[i + 2] || '';

            if (l1.startsWith('I') || l1.startsWith('ID') || l1.startsWith('A') || l1.startsWith('C')) {
                const issuingState = l1.substring(2, 5).replace(/</g, '').trim();
                let docNum = l1.substring(5, 14).replace(/</g, '').trim();
                // Si es Perú y tiene 9 caracteres, los 8 primeros son el DNI
                if (issuingState === 'PER' && docNum.length === 9 && /^\d{9}$/.test(docNum)) {
                    docNum = docNum.substring(0, 8);
                }

                const dobRaw = l2.substring(0, 6).replace(/O/g, '0');
                const sexChar = l2.charAt(7);
                const expRaw = l2.substring(8, 14).replace(/O/g, '0');
                const nationality = l2.substring(15, 18).replace(/</g, '').trim();

                const nameSegments = l3.split('<<');
                const surnames = (nameSegments[0] || '').replace(/</g, ' ').trim();
                const givenNames = (nameSegments[1] || '').replace(/</g, ' ').trim();

                const gender = sexChar === 'M' ? 'M' : sexChar === 'F' ? 'F' : null;
                const birthDate = parseMRZDate(dobRaw, false);
                const expiryDate = parseMRZDate(expRaw, true);

                return {
                    rawLines: [l1, l2, l3],
                    format: 'TD1',
                    documentCode: l1.substring(0, 2).replace(/</g, ''),
                    issuingState,
                    documentNumber: docNum,
                    nationality: nationality || issuingState,
                    birthDate: birthDate || undefined,
                    gender,
                    expiryDate: expiryDate || undefined,
                    surnames: surnames || undefined,
                    givenNames: givenNames || undefined,
                    fullName: [givenNames, surnames].filter(Boolean).join(' ') || undefined,
                };
            }
        }
    }

    return null;
}

// ============================================================================
// PARSER ESPECÍFICO PARA DNI (DNI Azul / Electrónico / General)
// ============================================================================

export function parseDniDocument(rawText: string, lines: string[]): ParsedDocumentData {
    const cleanText = sanitizeText(rawText);
    const upperText = cleanText.toUpperCase();

    // 1. Extraer MRZ si está disponible (DNI Electrónico reverso)
    const mrz = extractMRZ(lines);

    // 2. Número de DNI (8 dígitos para Perú o con prefijo)
    let numeroDocumento: string | null = mrz?.documentNumber || null;

    if (!numeroDocumento) {
        const dniWithPrefix = upperText.match(/(?:DNI|DOCUMENTO|N[°º]|DOC|C\.?I\.?)[\s.:]*([0-9]{8})/);
        if (dniWithPrefix) {
            numeroDocumento = dniWithPrefix[1] || null;
        } else {
            const eightDigits = upperText.match(/\b\d{8}\b/);
            if (eightDigits) {
                numeroDocumento = eightDigits[0];
            }
        }
    }

    // 3. Extracción de Nombres y Apellidos
    let apellidos: string | null = mrz?.surnames || null;
    let nombres: string | null = mrz?.givenNames || null;

    // DNI Azul y DNIe peruano suelen tener etiquetas
    if (!apellidos) {
        const ap1 = extractTextForLabels(lines, ['1ER APELLIDO', 'PRIMER APELLIDO', 'APELLIDO PATERNO']);
        const ap2 = extractTextForLabels(lines, ['2DO APELLIDO', 'SEGUNDO APELLIDO', 'APELLIDO MATERNO']);
        if (ap1 && ap2) {
            apellidos = `${ap1} ${ap2}`.trim();
        } else if (ap1) {
            apellidos = ap1;
        } else {
            const apGeneral = extractTextForLabels(lines, ['APELLIDOS', 'SURNAMES']);
            if (apGeneral && !apGeneral.includes('IDENTIFICACION')) {
                apellidos = apGeneral;
            }
        }
    }

    if (!nombres) {
        nombres = extractTextForLabels(lines, ['PRENOMBRES', 'NOMBRES', 'GIVEN NAMES']);
    }

    // Si aún no se encuentran por etiquetas, buscar por patrones en líneas sucesivas del DNI
    if (!apellidos && !nombres) {
        for (let i = 0; i < lines.length; i++) {
            const line = (lines[i] || '').trim().toUpperCase();
            if ((line.includes('APELLIDOS') || line.includes('1ER APELLIDO')) && !line.includes('IDENTIFICACION')) {
                const nextL = (lines[i + 1] || '').trim();
                if (nextL && !nextL.includes(':')) {
                    apellidos = nextL;
                }
            }
            if (line.includes('PRENOMBRES') || line.includes('NOMBRES')) {
                const nextL = (lines[i + 1] || '').trim();
                if (nextL && !nextL.includes(':')) {
                    nombres = nextL;
                }
            }
        }
    }

    // Limpieza de caracteres residuales en nombres/apellidos
    if (apellidos) apellidos = apellidos.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '').replace(/\s+/g, ' ').trim();
    if (nombres) nombres = nombres.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '').replace(/\s+/g, ' ').trim();

    const nombreCompleto = mrz?.fullName || (nombres && apellidos ? `${nombres} ${apellidos}` : nombres || apellidos || null);

    // 4. Género / Sexo
    let genero: 'M' | 'F' | null = mrz?.gender || null;
    if (!genero) {
        const sexoVal = extractTextForLabels(lines, ['SEXO', 'SEX', 'GENERO', 'GÉNERO']);
        if (sexoVal && /^(M|MASCULINO)$/i.test(sexoVal.trim())) {
            genero = 'M';
        } else if (sexoVal && /^(F|FEMENINO)$/i.test(sexoVal.trim())) {
            genero = 'F';
        } else if (/\b(?:SEXO|SEX|G[EÉ]NERO)[\s.:]*(M|MASCULINO)\b/i.test(upperText) || /\bMASCULINO\b/i.test(upperText)) {
            genero = 'M';
        } else if (/\b(?:SEXO|SEX|G[EÉ]NERO)[\s.:]*(F|FEMENINO)\b/i.test(upperText) || /\bFEMENINO\b/i.test(upperText)) {
            genero = 'F';
        }
    }

    // 5. Fechas: Nacimiento, Emisión, Caducidad
    let fechaNacimiento: string | null = mrz?.birthDate || null;
    let fechaEmision: string | null = null;
    let fechaCaducidad: string | null = mrz?.expiryDate || null;

    if (!fechaNacimiento) {
        fechaNacimiento = extractDateForLabels(lines, ['FECHA DE NACIMIENTO', 'FECHA NAC', 'NACIMIENTO', 'DATE OF BIRTH']);
    }

    fechaEmision = extractDateForLabels(lines, ['FECHA DE EMISION', 'FECHA DE EMISIÓN', 'EMISION', 'EMISIÓN', 'DATE OF ISSUE']);

    if (!fechaCaducidad) {
        fechaCaducidad = extractDateForLabels(lines, ['FECHA DE CADUCIDAD', 'CADUCIDAD', 'VENCIMIENTO', 'FECHA DE VENCIMIENTO', 'DATE OF EXPIRY']);
    }

    // Fallback de fechas si no hubo etiquetas pero hay fechas detectadas
    if (!fechaNacimiento) {
        const allDates = cleanText.match(/\b\d{2}[/-]\d{2}[/-]\d{4}\b/g) || [];
        if (allDates.length > 0) {
            fechaNacimiento = normalizeDate(allDates[0]);
            if (allDates.length > 1 && !fechaEmision) fechaEmision = normalizeDate(allDates[1]);
            if (allDates.length > 2 && !fechaCaducidad) fechaCaducidad = normalizeDate(allDates[2]);
        }
    }

    const edad = calculateAge(fechaNacimiento);

    // 6. Estado civil (evitar coincidencia con el encabezado de RENIEC "REGISTRO NACIONAL DE IDENTIFICACION Y ESTADO CIVIL")
    let estadoCivil: string | null = null;
    const estadoCivilVal = extractTextForLabels(lines, ['ESTADO CIVIL', 'EST. CIVIL']);
    if (estadoCivilVal && /^(SOLTERO[A]?|CASADO[A]?|VIUDO[A]?|DIVORCIADO[A]?|CONVIVIENTE|[SCVD])$/i.test(estadoCivilVal)) {
        estadoCivil = estadoCivilVal.toUpperCase();
    } else {
        const estadoFound = upperText.match(/\b(SOLTERO|SOLTERA|CASADO|CASADA|VIUDO|VIUDA|DIVORCIADO|DIVORCIADA)\b/);
        if (estadoFound && estadoFound[1]) {
            estadoCivil = estadoFound[1].toUpperCase();
        }
    }

    // 7. Ubigeo y Dirección
    let ubigeo: string | null = null;
    const ubigeoMatch = upperText.match(/(?:UBIGEO)[\s.:]*(\d{6})/);
    if (ubigeoMatch && ubigeoMatch[1]) {
        ubigeo = ubigeoMatch[1];
    }

    let direccion: string | null = null;
    const dirMatch = cleanText.match(/(?:DIRECCI[OÓ]N|DOMICILIO|DOM)[\s.:]+([A-Za-z0-9ÁÉÍÓÚáéíóúÑñ\s.,#-]+)/i);
    if (dirMatch && dirMatch[1]) {
        direccion = dirMatch[1].split('\n')[0]?.trim() || null;
    }

    // 8. Nacionalidad y País
    let nacionalidad = 'PERUANA';
    let pais = 'Peru';
    let paisId = 'PE';

    const nacText = extractTextForLabels(lines, ['NACIONALIDAD', 'NATIONALITY']);
    if (nacText) {
        nacionalidad = nacText.toUpperCase().trim();
    }

    return {
        tipoDocumento: 'DNI',
        numeroDocumento,
        nombres,
        apellidos,
        nombreCompleto,
        genero,
        fechaNacimiento,
        edad,
        fechaEmision,
        fechaCaducidad,
        nacionalidad,
        pais,
        paisId,
        direccion,
        estadoCivil,
        ubigeo,
        mrz,
    };
}

// ============================================================================
// PARSER ESPECÍFICO PARA PASAPORTE (MRZ ICAO Doc 9303 + Visual Zone)
// ============================================================================

export function parsePasaporteDocument(rawText: string, lines: string[]): ParsedDocumentData {
    const cleanText = sanitizeText(rawText);
    const upperText = cleanText.toUpperCase();

    // 1. Extracción primaria mediante zona de lectura mecánica (MRZ)
    const mrz = extractMRZ(lines);

    let numeroDocumento: string | null = mrz?.documentNumber || null;
    let nombres: string | null = mrz?.givenNames || null;
    let apellidos: string | null = mrz?.surnames || null;
    let genero: 'M' | 'F' | null = mrz?.gender || null;
    let fechaNacimiento: string | null = mrz?.birthDate || null;
    let fechaCaducidad: string | null = mrz?.expiryDate || null;
    let fechaEmision: string | null = null;
    let nacionalidad: string | null = mrz?.nationality || null;
    let pais: string | null = null;
    let paisId: string | null = null;

    // Si MRZ trajo el código ISO de 3 letras del país (ej: PER, USA, ESP)
    if (mrz?.nationality && ISO_COUNTRY_MAP[mrz.nationality]) {
        pais = ISO_COUNTRY_MAP[mrz.nationality]?.nombre || null;
        paisId = ISO_COUNTRY_MAP[mrz.nationality]?.id || null;
    } else if (mrz?.issuingState && ISO_COUNTRY_MAP[mrz.issuingState]) {
        pais = ISO_COUNTRY_MAP[mrz.issuingState]?.nombre || null;
        paisId = ISO_COUNTRY_MAP[mrz.issuingState]?.id || null;
    }

    // 2. Si falta algún dato, recurrir a la Zona de Inspección Visual (VIZ) del pasaporte
    if (!numeroDocumento) {
        const passNumVal = extractTextForLabels(lines, ['PASSPORT NO', 'PASAPORTE N', 'PASSPORT NUM', 'PASSPORT NUMBER', 'NO DE PASAPORTE']);
        if (passNumVal) {
            const cleanNum = passNumVal.replace(/[^A-Z0-9]/gi, '');
            if (cleanNum.length >= 6) numeroDocumento = cleanNum;
        }

        if (!numeroDocumento) {
            const genericPassMatch = upperText.match(/\b([A-Z][0-9]{7,8}|[0-9]{8,10})\b/);
            if (genericPassMatch) {
                numeroDocumento = genericPassMatch[1] || null;
            }
        }
    }

    if (!apellidos) {
        const apVal = extractTextForLabels(lines, ['APELLIDOS', 'SURNAMES', 'SURNAME', 'NOM']);
        if (apVal) {
            apellidos = apVal.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '').trim();
        }
    }

    if (!nombres) {
        const nomVal = extractTextForLabels(lines, ['NOMBRES', 'GIVEN NAMES', 'GIVEN NAME', 'PRÉNOMS', 'PRENOMS']);
        if (nomVal) {
            nombres = nomVal.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '').trim();
        }
    }

    if (!genero) {
        const sexVal = extractTextForLabels(lines, ['SEXO', 'SEX', 'GENERO', 'GÉNERO']);
        if (sexVal && /^(M|MASCULINO)$/i.test(sexVal.trim())) {
            genero = 'M';
        } else if (sexVal && /^(F|FEMENINO)$/i.test(sexVal.trim())) {
            genero = 'F';
        } else if (/\b(?:SEXO|SEX|G[EÉ]NERO)[\s.:]*(M|MASCULINO)\b/i.test(upperText) || /\bM\b/.test(upperText)) {
            genero = 'M';
        } else if (/\b(?:SEXO|SEX|G[EÉ]NERO)[\s.:]*(F|FEMENINO)\b/i.test(upperText) || /\bF\b/.test(upperText)) {
            genero = 'F';
        }
    }

    if (!fechaNacimiento) {
        fechaNacimiento = extractDateForLabels(lines, ['FECHA DE NACIMIENTO', 'DATE OF BIRTH', 'DATE DE NAISSANCE', 'NACIMIENTO', 'BIRTH']);
    }

    fechaEmision = extractDateForLabels(lines, ['FECHA DE EXPEDICION', 'FECHA DE EXPEDICIÓN', 'FECHA DE EMISION', 'FECHA DE EMISIÓN', 'DATE OF ISSUE', 'DATE DE DELIVRANCE']);

    if (!fechaCaducidad) {
        fechaCaducidad = extractDateForLabels(lines, ['FECHA DE CADUCIDAD', 'FECHA DE VENCIMIENTO', 'DATE OF EXPIRY', 'EXPIRY DATE', 'EXPIRATION']);
    }

    if (!nacionalidad) {
        const nacVal = extractTextForLabels(lines, ['NACIONALIDAD', 'NATIONALITY', 'NATIONALITE', 'NATIONALITÉ']);
        if (nacVal) {
            nacionalidad = nacVal.replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ\s]/g, '').trim().toUpperCase();
        }
    }

    // Identificar país si no vino de MRZ
    if (!pais) {
        if (upperText.includes('PERU') || upperText.includes('PERÚ') || upperText.includes('PERUANA')) {
            pais = 'Peru';
            paisId = 'PE';
            if (!nacionalidad) nacionalidad = 'PERUANA';
        } else if (upperText.includes('ESTADOS UNIDOS') || upperText.includes('UNITED STATES') || upperText.includes('USA')) {
            pais = 'United States';
            paisId = 'US';
        } else if (upperText.includes('ESPAÑA') || upperText.includes('SPAIN') || upperText.includes('ESPAÑOLA')) {
            pais = 'Spain';
            paisId = 'ES';
        } else if (nacionalidad) {
            pais = nacionalidad;
        }
    }

    const nombreCompleto = mrz?.fullName || (nombres && apellidos ? `${nombres} ${apellidos}` : nombres || apellidos || null);
    const edad = calculateAge(fechaNacimiento);

    return {
        tipoDocumento: 'Pasaporte',
        numeroDocumento,
        nombres,
        apellidos,
        nombreCompleto,
        genero,
        fechaNacimiento,
        edad,
        fechaEmision,
        fechaCaducidad,
        nacionalidad,
        pais,
        paisId,
        direccion: null,
        estadoCivil: null,
        ubigeo: null,
        mrz,
    };
}

// ============================================================================
// AUTO-DETECCIÓN INTELIGENTE DEL TIPO DE DOCUMENTO
// ============================================================================

export function detectDocumentType(rawText: string, lines: string[]): TipoDocumentoDetectado {
    const upperText = rawText.toUpperCase();

    // 1. Verificación de líneas MRZ de pasaporte (P<...)
    const hasPassportMRZ = lines.some((l) => {
        const clean = (l || '').replace(/\s+/g, '').toUpperCase();
        return (clean.startsWith('P<') || clean.startsWith('PAS<')) && clean.length >= 25;
    });

    if (hasPassportMRZ) return 'Pasaporte';

    // 2. Palabras clave de Pasaporte
    const passportKeywords = ['PASAPORTE', 'PASSPORT', 'PASSEPORT', 'REPUBLICA DEL PERU PASAPORTE', 'MINISTERIO DE RELACIONES EXTERIORES', 'MIGRACIONES'];
    const passportScore = passportKeywords.reduce((count, kw) => count + (upperText.includes(kw) ? 1 : 0), 0);

    // 3. Palabras clave de DNI
    const dniKeywords = ['DOCUMENTO NACIONAL DE IDENTIDAD', 'DNI', 'RENIEC', 'REGISTRO NACIONAL DE IDENTIFICACION', 'PRENOMBRES', '1ER APELLIDO', '2DO APELLIDO', 'UBIGEO', 'VOTACION', 'IDPER'];
    const dniScore = dniKeywords.reduce((count, kw) => count + (upperText.includes(kw) ? 1 : 0), 0);

    // 4. Palabras clave de Carnet de Extranjería
    if (upperText.includes('CARNET DE EXTRANJERIA') || upperText.includes('CARNÉ DE EXTRANJERÍA') || upperText.includes('MIGRACIONES PERU')) {
        return 'Carnet de Extranjeria';
    }

    if (passportScore > dniScore) {
        return 'Pasaporte';
    } else if (dniScore > 0 || /\b\d{8}\b/.test(upperText)) {
        return 'DNI';
    }

    return 'Otro';
}

// ============================================================================
// HANDLER PRINCIPAL POST /api/scan
// ============================================================================

export async function POST(request: Request) {
    try {
        const contentType = request.headers.get('content-type') || '';
        let imageBuffer: Buffer | null = null;
        let tipoDocumentoSolicitado: string | null = null;
        let lang = 'spa'; // Idioma por defecto en Tesseract OCR

        // 1. Procesar según Content-Type
        if (contentType.includes('multipart/form-data')) {
            const formData = await request.formData();
            console.log(formData);
            // Buscar el archivo de imagen en los nombres de campo más frecuentes
            const file = (
                formData.get('image') ||
                formData.get('file') ||
                formData.get('scan') ||
                formData.get('foto') ||
                formData.get('documento') ||
                formData.get('archivo')
            );

            if (file) {
                if (typeof file === 'string') {
                    if (file.startsWith('http://') || file.startsWith('https://')) {
                        const res = await fetch(file);
                        const arrayBuffer = await res.arrayBuffer();
                        imageBuffer = Buffer.from(arrayBuffer);
                    } else if (file.startsWith('data:image/') || /^[A-Za-z0-9+/=]+$/.test(file.slice(0, 100))) {
                        const base64Data = file.replace(/^data:image\/\w+;base64,/, '');
                        imageBuffer = Buffer.from(base64Data, 'base64');
                    }
                } else if (typeof file === 'object' && 'arrayBuffer' in file) {
                    const arrayBuffer = await file.arrayBuffer();
                    imageBuffer = Buffer.from(arrayBuffer);
                }
            }

            const tipoDocParam = (formData.get('tipoDocumento') || formData.get('tipo') || formData.get('documentType')) as string | null;
            if (tipoDocParam) tipoDocumentoSolicitado = tipoDocParam;

            const langParam = formData.get('lang') as string | null;
            if (langParam) lang = langParam;

        } else if (contentType.includes('application/json')) {
            const body = await request.json();

            const imageStr = body.image || body.base64 || body.imageBase64 || body.file || body.imageUrl || body.url;

            if (imageStr && typeof imageStr === 'string') {
                if (imageStr.startsWith('http://') || imageStr.startsWith('https://')) {
                    // Descargar imagen desde URL remota
                    const res = await fetch(imageStr);
                    const arrayBuffer = await res.arrayBuffer();
                    imageBuffer = Buffer.from(arrayBuffer);
                } else {
                    // String en Base64 (con o sin encabezado data:image/...;base64,)
                    const base64Data = imageStr.replace(/^data:image\/\w+;base64,/, '');
                    imageBuffer = Buffer.from(base64Data, 'base64');
                }
            }

            if (body.tipoDocumento || body.tipo || body.documentType) {
                tipoDocumentoSolicitado = body.tipoDocumento || body.tipo || body.documentType;
            }

            if (body.lang && typeof body.lang === 'string') {
                lang = body.lang;
            }

        } else if (contentType.startsWith('image/')) {
            // Envío directo de bytes binarios en el cuerpo de la petición
            const arrayBuffer = await request.arrayBuffer();
            imageBuffer = Buffer.from(arrayBuffer);

            // Obtener parámetros de la query URL si existen
            const url = new URL(request.url);
            tipoDocumentoSolicitado = url.searchParams.get('tipoDocumento') || url.searchParams.get('tipo');
            const urlLang = url.searchParams.get('lang');
            if (urlLang) lang = urlLang;
        }

        if (!imageBuffer || imageBuffer.length === 0) {
            return NextResponse.json(
                {
                    ok: false,
                    message: 'No se recibió ninguna imagen válida. Envíe un archivo en FormData (campo "image" o "file") o un JSON con "image" en base64/URL.',
                },
                { status: 400 }
            );
        }

        if (process.env.NODE_ENV === 'development') {
            console.log(`[OCR API] Imagen recibida (${imageBuffer.length} bytes). Cabecera:`, imageBuffer.slice(0, 24));
        }

        // 2. Preprocesar y normalizar la imagen con Sharp para Tesseract / Leptonica
        let processedBuffer: Buffer;
        try {
            processedBuffer = await sharp(imageBuffer)
                .rotate() // Auto-orientar con metadatos EXIF de la cámara móvil
                .resize({ width: 500, height: 500, fit: 'contain', withoutEnlargement: true })
                .png() // Convertir a PNG estándar para Leptonica OCR
                .toBuffer();
        } catch (sharpError: any) {
            // console.error('[OCR API] Error de decodificación de imagen con Sharp:', sharpError);
            return NextResponse.json(
                {
                    ok: false,
                    message: 'El archivo recibido no es una imagen válida o el formato no es compatible.',
                    error: sharpError?.message || String(sharpError),
                },
                { status: 400 }
            );
        }

        // 3. Ejecutar reconocimiento óptico de caracteres (OCR) con Tesseract.js
        const ocrResult = await Tesseract.recognize(processedBuffer, lang, {
            logger: (info) => {
                if (process.env.NODE_ENV === 'development' && info.status === 'recognizing text') {
                    console.log(`[Tesseract OCR] Progreso: ${(info.progress * 100).toFixed(0)}%`);
                }
            },
        });
        console.log(ocrResult.data.text.split('\n'));

        const rawText = ocrResult.data.text || '';
        const confidence = ocrResult.data.confidence;
        const cleanText = sanitizeText(rawText);
        const lines = cleanText
            .split('\n')
            .map((l) => l.trim())
            .filter((l) => l.length > 0);

        // 3. Determinar qué parser aplicar (DNI vs Pasaporte)
        let tipoFinal: TipoDocumentoDetectado;
        const docSolicitadoNorm = (tipoDocumentoSolicitado || '').toUpperCase().trim();

        if (docSolicitadoNorm === 'DNI') {
            tipoFinal = 'DNI';
        } else if (docSolicitadoNorm === 'PASAPORTE' || docSolicitadoNorm === 'PASSPORT') {
            tipoFinal = 'Pasaporte';
        } else if (docSolicitadoNorm.includes('EXTRANJER') || docSolicitadoNorm.includes('CARNET')) {
            tipoFinal = 'Carnet de Extranjeria';
        } else {
            // Auto-detección a partir del texto reconocido
            tipoFinal = detectDocumentType(rawText, lines);
        }

        // 4. Parsear información estructurada según el tipo
        let parsedData: ParsedDocumentData;
        if (tipoFinal === 'Pasaporte') {
            parsedData = parsePasaporteDocument(rawText, lines);
        } else if (tipoFinal === 'DNI') {
            parsedData = parseDniDocument(rawText, lines);
        } else {
            // Intentar parser de DNI primero; si detecta MRZ o pasaporte, cambiar
            const dniParsed = parseDniDocument(rawText, lines);
            if (dniParsed.mrz?.format === 'TD3' || (dniParsed.numeroDocumento && dniParsed.numeroDocumento.length > 8)) {
                parsedData = parsePasaporteDocument(rawText, lines);
                tipoFinal = 'Pasaporte';
            } else {
                parsedData = dniParsed;
                tipoFinal = 'DNI';
            }
        }

        // 5. Enriquecer con los registros de la base de datos (si están disponibles)
        // try {
        // if (db?.query?.tipoDocumento) {
        //     const nombreBuscado = tipoFinal === 'Pasaporte' ? 'Pasaporte' : 'DNI';
        //     const docDb = await db.query.tipoDocumento.findFirst({
        //         where: (td, { ilike }) => ilike(td.nombre, `%${nombreBuscado}%`),
        //     });
        //     if (docDb) {
        //         parsedData.tipoDocumentoId = docDb.id;
        //     }
        // }

        // if (db?.query?.pais && parsedData.pais) {
        //     const paisDb = await db.query.pais.findFirst({
        //         where: (p, { ilike, or, eq }) =>
        //             or(
        //                 ilike(p.nombre, `%${parsedData.pais}%`),
        //                 parsedData.paisId ? eq(p.id, parsedData.paisId) : undefined
        //             ),
        //     });
        //     if (paisDb) {
        //         parsedData.pais = paisDb.nombre;
        //         parsedData.paisId = paisDb.id;
        //     }
        // }
        // } catch (dbError) {
        // Si la base de datos no está disponible o falla la consulta, continuamos con los datos del OCR
        // console.warn('[OCR API] No se pudo consultar la base de datos para mapeo de IDs:', dbError);
        // }

        return NextResponse.json(
            {
                ok: true,
                message: `Documento (${tipoFinal}) procesado correctamente`,
                data: {
                    ...parsedData,
                    confidence: Number(confidence.toFixed(2)),
                    totalLineas: lines.length,
                    lineas: lines,
                    rawText: rawText.trim(),
                    algo: ocrResult.data.text
                },
            },
            { status: 200 }
        );
    } catch (error: any) {
        console.error('Error en /api/scan con Tesseract.js:', error);
        return NextResponse.json(
            {
                ok: false,
                message: 'Error al procesar la imagen con OCR',
                error: error?.message || String(error),
            },
            { status: 500 }
        );
    }
}

// Opcional: GET para comprobación de estado de la API de escaneo
export async function GET() {
    return NextResponse.json({
        ok: true,
        message: 'Endpoint de escaneo OCR activo (Tesseract.js). Envíe una petición POST con la imagen a procesar.',
        supportedTypes: ['DNI', 'Pasaporte', 'Auto-detección'],
    });
}