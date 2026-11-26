import Dashboard from "../../_ui/Dashboard";
import CajaMensualView from "./_ui/CajaMensualView";

export const metadata = {
    title: "Reporte Mensual de Caja | Sol del Oriente",
    description: "Consolidado mensual de ingresos por método de pago, comprobantes y canales de cobro.",
};

export default function CajaMensualPage() {
    return (
        <Dashboard theme="light">
            <CajaMensualView />
        </Dashboard>
    );
}