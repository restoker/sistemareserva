import { urlToBase64 } from '@/lib/Conversiones';
import { createPdf } from './createPdf';

export const ticketPrueba2 = async (output: string, data: any) => {
    const logoEmpresa = await urlToBase64(data.logo);
    console.log(logoEmpresa);
    const content = [
        {
            image: logoEmpresa,
            // fit: [141.73, 56.692],
            fit: [192, 72],
            alignment: 'center',
        },
    ];

    try {
        const response = await createPdf({ content }, output);
        // console.log(response);
        return response;
    } catch (e) {
        console.error(e);
        return { success: false, content: null, message: 'Error al generar el ticket' };
    }
}