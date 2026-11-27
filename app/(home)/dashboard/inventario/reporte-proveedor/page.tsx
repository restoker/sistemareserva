import { eq } from "drizzle-orm";
import db from "@/server";
import { auth } from "@/server/auth";
import { producto, productoCompra } from "@/server/schema";
import Dashboard from "../../_ui/Dashboard";
import ReporteProveedorView, {
    CompraItemDetalle,
    CompraProveedorRow,
    ProveedorOption,
} from "./_ui/ReporteProveedorView";

export const dynamic = "force-dynamic";

export default async function ReporteProveedorPage() {
    const session = await auth();

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white text-zinc-900 p-6">
                <p className="text-sm font-medium">No autorizado</p>
            </div>
        );
    }

    const [comprasRaw, proveedoresRaw, itemsRaw] = await Promise.all([
        db.query.compras.findMany({
            orderBy: (compras, { desc }) => [desc(compras.createdAt)],
            with: {
                proveedor: {
                    columns: {
                        id: true,
                        nombre: true,
                        razonSocial: true,
                        numeroDocumento: true,
                        telefono: true,
                        direccion: true,
                    },
                },
                tipoComprobantePago: {
                    columns: {
                        nombre: true,
                    },
                },
                usuario: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                    },
                },
            },
        }),
        db.query.proveedores.findMany({
            orderBy: (prov, { asc }) => [asc(prov.nombre)],
            columns: {
                id: true,
                nombre: true,
                razonSocial: true,
                numeroDocumento: true,
                telefono: true,
                direccion: true,
                activo: true,
            },
        }),
        db
            .select({
                id: productoCompra.id,
                compraId: productoCompra.compraId,
                cantidad: productoCompra.cantidad,
                precioCompra: productoCompra.precioCompra,
                productoNombre: producto.nombre,
            })
            .from(productoCompra)
            .innerJoin(producto, eq(productoCompra.productoId, producto.id)),
    ]);

    const itemsByCompraId = new Map<string, CompraItemDetalle[]>();
    for (const row of itemsRaw) {
        const list = itemsByCompraId.get(row.compraId) ?? [];
        list.push({
            id: row.id,
            productoNombre: row.productoNombre,
            cantidad: Number(row.cantidad || 0),
            precioCompra: Number(row.precioCompra || 0),
        });
        itemsByCompraId.set(row.compraId, list);
    }

    const compras: CompraProveedorRow[] = comprasRaw.map((c) => {
        const prov = c.proveedor;
        const nombreUsuario = [c.usuario?.name, c.usuario?.lastname]
            .filter(Boolean)
            .join(" ")
            .trim();

        return {
            id: c.id,
            monto: Number(c.monto || 0),
            numeroComprobante: c.numeroComprobante || "S/N",
            isACredito: Boolean(c.isACredito),
            numeroDiasCredito: c.numeroDiasCredito ?? null,
            estado: c.estado === "pagado" ? "pagado" : "pendiente",
            createdAt: c.createdAt ? c.createdAt.toISOString() : null,
            fechaComprobante: c.fechaComprobante ? c.fechaComprobante.toISOString() : null,
            cajaId: c.cajaId,
            tipoComprobante: c.tipoComprobantePago?.nombre || "Comprobante",
            responsable: nombreUsuario || "Sin asignar",
            proveedor: {
                id: prov?.id || "",
                nombre: prov?.nombre || "Proveedor sin asignar",
                razonSocial: prov?.razonSocial ?? null,
                numeroDocumento: prov?.numeroDocumento ?? null,
                telefono: prov?.telefono ?? null,
                direccion: prov?.direccion ?? null,
            },
            items: itemsByCompraId.get(c.id) ?? [],
        };
    });

    const proveedores: ProveedorOption[] = proveedoresRaw.map((p) => ({
        id: p.id,
        nombre: p.nombre,
        razonSocial: p.razonSocial ?? null,
        numeroDocumento: p.numeroDocumento ?? null,
        telefono: p.telefono ?? null,
        direccion: p.direccion ?? null,
        activo: Boolean(p.activo),
    }));

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <ReporteProveedorView compras={compras} proveedores={proveedores} />
            </div>
        </Dashboard>
    );
}
