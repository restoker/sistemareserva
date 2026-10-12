import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import db from '@/server';
import { procesoScanner } from '@/server/schema';
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export async function GET() {
    return NextResponse.json({ mensaje: '¡Hola desde la API de Next.js!' });
}

export async function POST(request: Request) {
    try {
        const data = await request.formData();

        // Extraer campos de texto
        // const tipoHuesped = data.get('tipoHuesped') as string;
        const nombres = data.get('nombres') as string;
        const apellidos = data.get('apellidos') as string;
        const tipoDocumentoRaw = data.get('tipoDocumentoRaw') as string;
        const numeroDocumento = data.get('numeroDocumento') as string;
        const telefono = data.get('telefono') as string | undefined;
        const nacionalidad = data.get('nacionalidad') as string;
        const edad = data.get('edad') as string;
        const genero = data.get('genero') as 'M' | 'F' | null;
        const direccion = data.get('direccion') as string | undefined;
        const email = data.get('email') as string | undefined;

        // Extraer archivo de imagen
        const file = data.get('firma') as File | null;
        const file2 = data.get('firmaRecepcionista') as File | null;

        if (!file || !file2) return NextResponse.json({ ok: false, message: 'No se subió ninguna imagen' }, { status: 400 });

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        const bytes2 = await file2.arrayBuffer();
        const buffer2 = Buffer.from(bytes2);

        // subir los archivos a cloudinary
        const uploadedImage = await uploadImage(file);
        const uploadedImage2 = await uploadImage(file2);

        if (!uploadedImage || !uploadedImage2) return NextResponse.json({ ok: false, message: 'Error al subir las imagenes' }, { status: 500 });

        const tipoDocumento = await db.query.tipoDocumento.findFirst({
            where: (tipoDocumento, { eq }) => eq(tipoDocumento.nombre, tipoDocumentoRaw),
        });
        if (!tipoDocumento) return NextResponse.json({ ok: false, message: 'Tipo de documento no encontrado' }, { status: 400 });

        // insertar en la tabla procesoScanner

        // const procesoCreado = await db.insert(procesoScanner).values({
        //     nombre: nombres,
        //     apellidos,
        //     numeroDocumento,
        //     tipoDocumentoId: tipoDocumento.id,
        //     telefono,
        //     nacionalidad,
        //     edad,
        //     genero,
        //     direccion,
        //     email,
        //     firma: uploadedImage,
        //     firmaRecepcionista: uploadedImage2,
        // });

        return NextResponse.json({
            ok: true,
            message: 'Datos e imagen recibidos con éxito',
            // data: { nombreCompleto, numeroDocumento, telefono, nacionalidad, edad, genero, direccion, email, filename: file.name },
        }, { status: 201 });

    } catch (error) {
        return NextResponse.json({ success: false, message: 'Error en el servidor', error }, { status: 500 });
    }
}


const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${base64Image}`);
        return result.secure_url;
    } catch (e) {
        // console.log(e);
        return null;
    }
}