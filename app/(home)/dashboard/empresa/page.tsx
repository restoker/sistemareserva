import db from "@/server";

export default async function EmpresaPage() {
    const empresa = await db.query.empresa.findFirst();
    return (
        <div className="flex flex-col gap-y-4">
            <h1 className="text-white">Empresa</h1>
        </div>
    );
}