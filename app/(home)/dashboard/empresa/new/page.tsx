import { Suspense } from "react";
import Dashboard from "../../_ui/Dashboard";
import FormNewEmpresa from "./_ui/FormNewEmpresa";

export default function NewEmpresaForm() {
    return (
        <Dashboard theme="light">
            <Suspense
                fallback={
                    <div className="w-full max-w-4xl mx-auto space-y-6" aria-label="Cargando formulario...">
                        <div className="space-y-2 pb-5 border-b border-zinc-200">
                            <div className="h-4 w-36 bg-zinc-200 rounded" />
                            <div className="h-7 w-64 bg-zinc-200 rounded" />
                            <div className="h-4 w-96 max-w-full bg-zinc-100 rounded" />
                        </div>
                        <div className="rounded-lg border border-zinc-200 bg-white p-6 space-y-4">
                            <div className="h-5 w-44 bg-zinc-200 rounded" />
                            <div className="h-24 w-full bg-zinc-100 rounded-md" />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="h-10 bg-zinc-100 rounded-md" />
                                <div className="h-10 bg-zinc-100 rounded-md" />
                            </div>
                        </div>
                    </div>
                }
            >
                <FormNewEmpresa />
            </Suspense>
        </Dashboard>
    );
}
