import Dashboard from "../_ui/Dashboard";

export default function ReservasPage() {
    // obtener los dias de un mes usando js: https://stackoverflow.com/questions/13146418/find-all-the-days-in-a-month-with-date-object
    const obtenerDiasDelMes = (fecha: Date) => {
        const diasDelMes = [];
        const fechaFinal = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
        for (let i = 1; i <= fechaFinal.getDate(); i++) {
            diasDelMes.push(new Date(fecha.getFullYear(), fecha.getMonth(), i));
        }
        return diasDelMes;
    };
    const diasDelMes = obtenerDiasDelMes(new Date());
    // console.log(diasDelMes);
    return (
        <div className="flex min-h-dvh w-full">
            <Dashboard>
                <h1>Reservas</h1>
            </Dashboard>
        </div>
    )
}