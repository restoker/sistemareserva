import Dashboard from "../_ui/Dashboard";
// import ListPrinters from "./_ui/ListPrinters";
// import { connect } from 'node:net'
// import { render, Printer, Text } from 'react-thermal-printer'
import ListPrinters from "./_ui/ListPrinters";

export default async function ImpresorasPage() {
    // const data = await render(
    //     <Printer type="epson">
    //         <Text>Hello World</Text>
    //     </Printer>
    // );
    // const conn = connect({
    //     host: '192.168.1.147',
    //     port: 9100,
    //     // port: 443,
    //     timeout: 3000,
    // }, () => {
    //     conn.write(Buffer.from(data), () => {
    //         conn.destroy();
    //     });
    // });
    return (
        <Dashboard>
            <h1 className="text-white">Impresoras</h1>
            <ListPrinters />
        </Dashboard>
    )
}