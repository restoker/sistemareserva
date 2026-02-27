import Dashboard from "../../../_ui/Dashboard";
import FormNewUser from "./_ui/FormNewUser";

export default function NewUserPage() {
    return (
        <Dashboard>
            <h1 className="text-2xl font-bold text-lime-400 py-5">Nuevo usuario</h1>
            <FormNewUser />
        </Dashboard>
    )
}