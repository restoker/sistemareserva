const resumenComanda = {
    subTotal: 'S/ 38.14',
    tax: 'S/ 6.86',
    total: 'S/ 45.00',
    items: [
        {
            id: 1,
            title: 'Agua Mineral San Mateo 600ml',
            description: 'Bebida embotellada sin gas.',
            quantity: '2',
            rate: 'S/ 4.50',
            price: 'S/ 9.00',
        },
        {
            id: 2,
            title: 'Café Expreso Doble',
            description: 'Café orgánico de Chanchamayo recién molido.',
            quantity: '2',
            rate: 'S/ 8.00',
            price: 'S/ 16.00',
        },
        {
            id: 3,
            title: 'Sándwich Club Sol del Oriente',
            description: 'Pollo deshilachado, queso edam y papas nativas.',
            quantity: '1',
            rate: 'S/ 20.00',
            price: 'S/ 20.00',
        },
    ],
};

const ProductosTable = () => {
    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
                <h2 className="text-base font-semibold text-zinc-100">Detalle de Comanda</h2>
                <table className="mt-6 w-full text-left text-sm whitespace-nowrap">
                    <thead className="border-b border-zinc-800 text-xs text-zinc-400">
                        <tr>
                            <th scope="col" className="py-2.5 font-normal">
                                Producto
                            </th>
                            <th scope="col" className="hidden py-2.5 pl-8 text-right font-normal sm:table-cell">
                                Cant.
                            </th>
                            <th scope="col" className="hidden py-2.5 pl-8 text-right font-normal sm:table-cell">
                                Tarifa
                            </th>
                            <th scope="col" className="py-2.5 pl-8 text-right font-normal">
                                Importe
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/80">
                        {resumenComanda.items.map((item) => (
                            <tr key={item.id}>
                                <td className="max-w-0 py-3.5 align-top">
                                    <div className="truncate font-medium text-zinc-100">{item.title}</div>
                                    <div className="truncate text-xs text-zinc-400">{item.description}</div>
                                </td>
                                <td className="hidden py-3.5 pl-8 text-right align-top text-zinc-300 tabular-nums sm:table-cell">
                                    {item.quantity}
                                </td>
                                <td className="hidden py-3.5 pl-8 text-right align-top text-zinc-300 tabular-nums sm:table-cell">
                                    {item.rate}
                                </td>
                                <td className="py-3.5 pl-8 text-right align-top text-zinc-100 font-medium tabular-nums">
                                    {item.price}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="border-t border-zinc-800 text-xs">
                        <tr>
                            <th scope="row" colSpan={3} className="pt-4 text-right font-normal text-zinc-400">
                                Op. Gravada
                            </th>
                            <td className="pt-4 pl-8 text-right text-zinc-200 tabular-nums">
                                {resumenComanda.subTotal}
                            </td>
                        </tr>
                        <tr>
                            <th scope="row" colSpan={3} className="pt-2 text-right font-normal text-zinc-400">
                                I.G.V. (18%)
                            </th>
                            <td className="pt-2 pl-8 text-right text-zinc-200 tabular-nums">
                                {resumenComanda.tax}
                            </td>
                        </tr>
                        <tr>
                            <th scope="row" colSpan={3} className="pt-2 text-right font-semibold text-zinc-100">
                                Total
                            </th>
                            <td className="pt-2 pl-8 text-right font-semibold text-zinc-100 tabular-nums">
                                {resumenComanda.total}
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
};

export default ProductosTable;
