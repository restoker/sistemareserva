import { BreadcrumbItem, Breadcrumbs } from "@heroui/breadcrumbs";
import Dashboard from "../_ui/Dashboard";
import ResepcionLayout from "./_ui/ResepcionLayout";
import Rooms from "./_ui/Rooms";


export default function RecepcionPage() {
    return (
        <Dashboard>
            <div className="h-full w-full px-2">
                <nav className="my-4 px-2 py-2">
                    <Breadcrumbs>
                        <BreadcrumbItem>Home</BreadcrumbItem>
                        <BreadcrumbItem>Shoes Category</BreadcrumbItem>
                        <BreadcrumbItem>Training Shoes</BreadcrumbItem>
                    </Breadcrumbs>
                </nav>
                <div className="flex gap-x-6">
                    <ResepcionLayout>
                        {/* <ProductsGrid className="grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" /> */}
                        <Rooms />
                    </ResepcionLayout>
                </div>
            </div>
        </Dashboard>
    )
}