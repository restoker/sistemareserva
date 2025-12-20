import { BreadcrumbItem, Breadcrumbs } from "@heroui/breadcrumbs";
import Dashboard from "../_ui/Dashboard";
import ResepcionLayout from "./_ui/ResepcionLayout";
import Rooms from "./_ui/Rooms";
import db from "@/server";


export default async function RecepcionPage() {
    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
        }
    });

    // sort by numero
    habitaciones.sort((a, b) => a.numero - b.numero);
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="">
                    <Breadcrumbs>
                        <BreadcrumbItem>Home</BreadcrumbItem>
                        <BreadcrumbItem>Shoes Category</BreadcrumbItem>
                        <BreadcrumbItem>Training Shoes</BreadcrumbItem>
                    </Breadcrumbs>
                </nav>
                <div className="flex gap-x-6">
                    <ResepcionLayout>
                        {/* <ProductsGrid className="grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" /> */}
                        <Rooms rooms={habitaciones} />
                    </ResepcionLayout>
                </div>
            </div>
        </Dashboard>
    )
}