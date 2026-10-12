import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

/**
 * Guarda un archivo adjunto (Base64 dataURL, File, Blob, Buffer o string)
 * en la carpeta local del proyecto (`public/uploads/documentos`)
 * con un nombre único que incluye el identificador proporcionado (ej. número de documento)
 * para facilitar su posterior consulta y visualización.
 *
 * Formato del nombre generado:
 * doc_${identificador}_${timestamp}_${uuidUnico}.${ext}
 * Ejemplo:
 * doc_70654321_1725148800000_a1b2c3d4.jpg
 *
 * @param documento - Archivo en formato base64 DataURL, string base64, File, Blob o Buffer
 * @param identifier - Identificador relevante (número de documento, DNI, RUC, pasaporte, etc.)
 * @returns Ruta pública relativa (ej: '/uploads/documentos/doc_70654321_1725148800000_a1b2c3d4.jpg') o null si no hay documento
 */
export async function saveDocumentoAdjunto(
    documento: unknown,
    identifier?: string
): Promise<string | null> {
    if (!documento) return null;

    try {
        const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'documentos');
        if (!fs.existsSync(uploadDir)) {
            await fs.promises.mkdir(uploadDir, { recursive: true });
        }

        let buffer: Buffer | null = null;
        let ext = '.png';

        // 1. Si es un string (Data URL Base64 o String Base64)
        if (typeof documento === 'string') {
            const trimmed = documento.trim();
            if (!trimmed) return null;

            // Si ya es una ruta previamente guardada o URL remota, conservarla
            if (
                trimmed.startsWith('/uploads/') ||
                trimmed.startsWith('http://') ||
                trimmed.startsWith('https://')
            ) {
                return trimmed;
            }

            const dataUrlMatch = trimmed.match(/^data:([a-zA-Z0-9/.-]+);base64,(.+)$/);
            if (dataUrlMatch) {
                const mimeType = dataUrlMatch[1].toLowerCase();
                const base64Data = dataUrlMatch[2];
                buffer = Buffer.from(base64Data, 'base64');

                if (mimeType.includes('pdf')) {
                    ext = '.pdf';
                } else if (mimeType.includes('jpeg') || mimeType.includes('jpg')) {
                    ext = '.jpg';
                } else if (mimeType.includes('webp')) {
                    ext = '.webp';
                } else if (mimeType.includes('png')) {
                    ext = '.png';
                } else if (mimeType.includes('svg')) {
                    ext = '.svg';
                }
            } else {
                // String base64 directo
                buffer = Buffer.from(trimmed, 'base64');
            }
        }
        // 2. Si es un objeto File / Blob del navegador
        else if (
            typeof documento === 'object' &&
            documento !== null &&
            'arrayBuffer' in documento &&
            typeof (documento as Blob).arrayBuffer === 'function'
        ) {
            const blobOrFile = documento as File;
            const arrayBuffer = await blobOrFile.arrayBuffer();
            buffer = Buffer.from(arrayBuffer);

            if (blobOrFile.name && typeof blobOrFile.name === 'string') {
                const parsedExt = path.extname(blobOrFile.name);
                if (parsedExt) ext = parsedExt.toLowerCase();
            } else if (blobOrFile.type) {
                const type = blobOrFile.type.toLowerCase();
                if (type.includes('pdf')) ext = '.pdf';
                else if (type.includes('jpeg') || type.includes('jpg')) ext = '.jpg';
                else if (type.includes('webp')) ext = '.webp';
                else if (type.includes('png')) ext = '.png';
            }
        }
        // 3. Si es un Buffer directo
        else if (Buffer.isBuffer(documento)) {
            buffer = documento;
        }
        // 4. Si es Uint8Array
        else if (documento instanceof Uint8Array) {
            buffer = Buffer.from(documento);
        }

        if (!buffer || buffer.length === 0) {
            return null;
        }

        // Construir nombre descriptivo y único para posterior consulta
        const safeIdentifier = (identifier || 'doc').replace(/[^a-zA-Z0-9_-]/g, '_');
        const timestamp = Date.now();
        const uniqueId = crypto.randomUUID().replace(/-/g, '').slice(0, 8);
        const filename = `doc_${safeIdentifier}_${timestamp}_${uniqueId}${ext}`;
        const filePath = path.join(uploadDir, filename);

        await fs.promises.writeFile(filePath, buffer);

        // Retorna la ruta relativa accesible desde la web y almacenable en base de datos
        return `/uploads/documentos/${filename}`;
    } catch (error) {
        console.error('Error al guardar documento adjunto:', error);
        return null;
    }
}
