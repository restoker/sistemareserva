
import printJS from "print-js";
import * as pdfMake from "pdfmake/build/pdfmake";
import "pdfmake/build/vfs_fonts";
import { TDocumentDefinitions } from "pdfmake/interfaces";

interface Props {
    pageSize: {
        width: number;
        height: number;
    };
    pageMargins: number[];
    info: {
        title: string;
        author: string;
    };
    styles: { [key: string]: any; };
    content: any;
}

const createPdf = async (props: Props, output = "print") => {
    return new Promise((resolve, reject) => {
        try {
            const {
                pageSize = {
                    width: 226.77,
                    height: 841.88,
                },
                pageMargins = [5.66, 5.66, 5.66, 5.66],
                info = {},
                styles = {},
                content,
            } = props;
            // generate a type for docDefinition
            const docDefinition = {
                pageSize, //TAMAÑO HOJA
                pageMargins, //MARGENES HOJA
                info, //METADATA PDF
                styles, //ESTILOS PDF
                content, // CONTENIDO PDF
            };
            if (output === "b64") {
                const pdfMakeCreatePdf = pdfMake.createPdf(docDefinition as TDocumentDefinitions);
                pdfMakeCreatePdf.getBase64((data) => {
                    resolve({
                        success: true,
                        content: data,
                        message: "Archivo generado correctamente.",
                    });
                });
                return;
            } else if (output === "print") {
                //ENVIAR A IMPRESIÓN DIRECTA
                const pdfMakeCreatePdf = pdfMake.createPdf(docDefinition as TDocumentDefinitions);
                pdfMakeCreatePdf.getBase64((data) => {
                    printJS({
                        printable: data,
                        type: "pdf",
                        base64: true,
                    });
                    resolve({
                        seccess: true,
                        content: null,
                        message: "Documento enviado a impresión.",
                    });
                });
                return
            }
            reject({
                success: false,
                content: null,
                message: "Debes enviar tipo salida.",
            });
        } catch (e) {
            if (e instanceof Error) {
                console.error("Caught an Error object:", e.message);
                reject({
                    success: false,
                    content: null,
                    message: e.message,
                });
            } else {
                console.error("Caught an unknown error:", e);
                reject({
                    success: false,
                    content: null,
                    message: "No se pudo generar el proceso.",
                });
            }
        }
    });
};
export default createPdf;