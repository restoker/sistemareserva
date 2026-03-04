import { getProductosPorPage } from "@/server/actions/productos/get-productos-por-page";
import Dashboard from "../../../_ui/Dashboard";
import Store from "./_ui/Store";
import { redirect } from "next/navigation";
import db from "@/server";
// import db from "@/server";

export default async function LugarVentaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }) {
    const { id } = await params;
    const { page } = await searchParams;
    const ITEMS_PER_PAGE = 12;
    const pageValue = page ? parseInt(page) : 1;
    // const currentPage = Number(page) || 1;
    // const productos = await db.query.producto.findMany({
    //     where: (producto, { eq }) => eq(producto.lugarVentaId, id)
    // });
    // Example usage to get the second page with 10 items per page
    const { productos, totalProductos, currentPage, pagination } = await getProductosPorPage(pageValue, ITEMS_PER_PAGE, id);
    if (productos.length === 0 && Number(page) > 1) {
        redirect(`/dashboard/market/products`);
    }

    const tiposDePago = await db.query.tipoPago.findMany();

    const habitacionesOcupadas = await db.query.habitacion.findMany({
        where: (habitacion, { eq }) => eq(habitacion.estado, 'ocupado'),
        with: {
            amenitiesHabitacion: true,
            tipoHabitacion: true,
        }
    });
    // console.log(habitacionesOcupadas);
    return (
        <Dashboard>
            {/* <main>
                <header className="relative isolate pt-16">
                    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
                        <div className="absolute top-full left-16 -mt-16 transform-gpu opacity-50 blur-3xl xl:left-1/2 xl:-ml-80 dark:opacity-30">
                            <div
                                style={{
                                    clipPath:
                                        'polygon(100% 38.5%, 82.6% 100%, 60.2% 37.7%, 52.4% 32.1%, 47.5% 41.8%, 45.2% 65.6%, 27.5% 23.4%, 0.1% 35.3%, 17.9% 0%, 27.7% 23.4%, 76.2% 2.5%, 74.2% 56%, 100% 38.5%)',
                                }}
                                className="aspect-1154/678 w-288.5 bg-linear-to-br from-[#FF80B5] to-[#9089FC]"
                            />
                        </div>
                        <div className="absolute inset-x-0 bottom-0 h-px bg-gray-900/5 dark:bg-white/5" />
                    </div>

                    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                        <div className="mx-auto flex max-w-2xl items-center justify-between gap-x-8 lg:mx-0 lg:max-w-none">
                            <div className="flex items-center gap-x-6">
                                <img
                                    alt=""
                                    src="/img/logo.svg"
                                    className="size-16 flex-none rounded-full bg-gray-100 outline -outline-offset-1 outline-black/5 dark:bg-gray-800 dark:outline-white/10"
                                />
                                <h1>
                                    <div className="text-sm/6 text-gray-500 dark:text-gray-400">
                                        Invoice <span className="text-gray-700 dark:text-gray-300">#00001</span>
                                    </div>
                                    <div className="mt-1 text-base font-semibold text-gray-900 dark:text-white">Tuple, Inc</div>
                                </h1>
                            </div>
                            <div className="flex items-center gap-x-4 sm:gap-x-6">
                                <button type="button" className="hidden text-sm/6 font-semibold text-gray-900 sm:block dark:text-white">
                                    Copy URL
                                </button>
                                <a href="#" className="hidden text-sm/6 font-semibold text-gray-900 sm:block dark:text-white">
                                    Edit
                                </a>
                                <a
                                    href="#"
                                    className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:shadow-none dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-500"
                                >
                                    Send
                                </a>

                                <Menu as="div" className="relative sm:hidden">
                                    <MenuButton className="relative block">
                                        <span className="absolute -inset-3" />
                                        <span className="sr-only">More</span>
                                        <EllipsisVerticalIcon aria-hidden="true" className="size-5 text-gray-500 dark:text-gray-400" />
                                    </MenuButton>

                                    <MenuItems
                                        transition
                                        className="absolute right-0 z-10 mt-0.5 w-32 origin-top-right rounded-md bg-white py-2 shadow-lg outline-1 outline-gray-900/5 transition data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in dark:bg-gray-800 dark:shadow-none dark:-outline-offset-1 dark:outline-white/10"
                                    >
                                        <MenuItem>
                                            <button
                                                type="button"
                                                className="block w-full px-3 py-1 text-left text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-white dark:data-focus:bg-white/5"
                                            >
                                                Copy URL
                                            </button>
                                        </MenuItem>
                                        <MenuItem>
                                            <a
                                                href="#"
                                                className="block px-3 py-1 text-sm/6 text-gray-900 data-focus:bg-gray-50 data-focus:outline-hidden dark:text-white dark:data-focus:bg-white/5"
                                            >
                                                Edit
                                            </a>
                                        </MenuItem>
                                    </MenuItems>
                                </Menu>
                            </div>
                        </div>
                    </div>
                </header>

                <ProductosTable />

            </main> */}

            <Store productos={productos} totalPages={totalProductos} pagination={pagination} habitacionesOcuapdas={habitacionesOcupadas} lugarId={id} />

        </Dashboard>
    )
}