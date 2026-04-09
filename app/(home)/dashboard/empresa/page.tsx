import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import ListEmpresas from "./_ui/ListEmpresas";
import Link from "next/link";
import { BuildingOffice2Icon, PlusIcon } from "@heroicons/react/24/outline";

export default async function EmpresaPage() {

    const empresas = await db.query.empresa.findMany({
        where: (empresa, { eq }) => eq(empresa.isActive, true),
    });
    // console.log(empresas);
    return (
        <Dashboard>
            {/* <h1 className="text-white">Empresa</h1> */}
            {/* <GeneralFormEmpresa /> */}
            <div className="flex flex-col">
                {empresas.length === 0
                    ?
                    <Link
                        href={'/dashboard/empresa/new'}
                        className='bg-lime-500 text-zinc-950 rounded-lg p-2 mt-6 text-sm flex gap-1 max-w-xs self-end'
                    >
                        <PlusIcon className='size-5'
                        />
                        Registrar empresa
                    </Link>
                    :
                    <Link
                        href={`/dashboard/empresa/new?id=${empresas[0].id}`}
                        className='bg-lime-500 text-zinc-950 rounded-lg p-2 mt-6 text-sm flex gap-1 max-w-xs self-end font-bold'
                    >
                        <PlusIcon className='size-5'
                        />
                        Editar empresa
                    </Link>

                }
                {empresas.length > 0
                    ? <ListEmpresas empresas={empresas} />
                    : <div className="text-center py-10">
                        <BuildingOffice2Icon aria-hidden="true" className="mx-auto size-12 text-gray-400 dark:text-gray-500" />
                        <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">No tiene ninguna empresa registrada</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Para empezar a administrar, debe tener al menos una empresa.</p>
                        <div className="mt-6">
                            <Link href={'/dashboard/empresa/new'}>
                                <button
                                    type="button"
                                    className="inline-flex items-center rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-500 dark:focus-visible:outline-lime-600 cursor-pointer group"
                                >
                                    <PlusIcon aria-hidden="true" className="mr-1.5 -ml-0.5 size-5 group-hover:rotate-180 transition-all duration-300 font-bold" />
                                    Nueva empresa
                                </button>
                            </Link>
                        </div>
                    </div>
                }
            </div>
        </Dashboard>
    );
}