import Dashboard from "../../../_ui/Dashboard";
import FormNewCategoria from "./_ui/FormNewCategoria";

export default function NewCategoriaPage() {
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="py-2">
                    <h2 className="text-lg font-bold text-white text-center">Administrar categorias</h2>
                </nav>
                <div className="flex gap-x-6">
                    <FormNewCategoria />
                </div>
            </div>
        </Dashboard>
    )
}