import { Suspense } from "react";
import Dashboard from "../../_ui/Dashboard";
import FormNewEmpresa from "./_ui/FormNewEmpresa";

export default function NewEmpresaForm() {
    return (
        <Dashboard>
            <Suspense
                fallback={
                    <div className="w-full max-w-4xl mx-auto space-y-6">
                        <div className="h-8 w-48 bg-zinc-800/60 rounded-md" />
                        <div className="h-4 w-72 bg-zinc-800/40 rounded-md" />
                        <div className="h-96 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-6" />
                    </div>
                }
            >
                <FormNewEmpresa />
            </Suspense>
        </Dashboard>
    );
}
