import db from "@/server";
import { notFound, redirect } from "next/navigation";

export default async function ComprobanteIdPage({ params }: { params: Promise<{ id: string }> }) {

    const { id } = await params;

    let page = id ? Number(id) : undefined;

    if (!page) {
        redirect('/dashboard');
    }

    if (isNaN(Number(page))) {
        notFound();
    }

    const comprobante = await db.query.comprobantePago.findFirst({
        where: (comprobantePago, { eq }) => eq(comprobantePago.id, Number(id)),
    });

    // console.log(comprobante);

    return (
        <div>
            <h1>Hello Page</h1>
        </div>
    );
}