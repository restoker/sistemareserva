const invoice = {
    subTotal: '$8,800.00',
    tax: '$1,760.00',
    total: '$10,560.00',
    items: [
        {
            id: 1,
            title: 'Logo redesign',
            description: 'New logo and digital asset playbook.',
            hours: '20.0',
            rate: '$100.00',
            price: '$2,000.00',
        },
        {
            id: 2,
            title: 'Website redesign',
            description: 'Design and program new company website.',
            hours: '52.0',
            rate: '$100.00',
            price: '$5,200.00',
        },
        {
            id: 3,
            title: 'Business cards',
            description: 'Design and production of 3.5" x 2.0" business cards.',
            hours: '12.0',
            rate: '$100.00',
            price: '$1,200.00',
        },
        {
            id: 4,
            title: 'T-shirt design',
            description: 'Three t-shirt design concepts.',
            hours: '4.0',
            rate: '$100.00',
            price: '$400.00',
        },
    ],
}

const ProductosTable = () => {
    return (
        <>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto grid max-w-2xl grid-cols-1 grid-rows-1 items-start gap-x-8 gap-y-8 lg:mx-0 lg:max-w-none lg:grid-cols-3">
                    {/* Invoice */}
                    <div className="-mx-4 px-4 py-8 shadow-xs ring-1 ring-gray-900/5 sm:mx-0 sm:rounded-lg sm:px-8 sm:pb-14 lg:col-span-3 lg:row-span-3 lg:row-end-3 xl:px-16 xl:pt-16 xl:pb-20 dark:shadow-none dark:ring-white/10">
                        <h2 className="text-base font-semibold text-gray-900 dark:text-white">Invoice</h2>
                        <dl className="mt-6 grid grid-cols-1 text-sm/6 sm:grid-cols-2">
                            <div className="sm:pr-4">
                                <dt className="inline text-gray-500 dark:text-gray-400">Issued on</dt>{' '}
                                <dd className="inline text-gray-700 dark:text-gray-300">
                                    <time dateTime="2023-23-01">January 23, 2023</time>
                                </dd>
                            </div>
                            <div className="mt-2 sm:mt-0 sm:pl-4">
                                <dt className="inline text-gray-500 dark:text-gray-400">Due on</dt>{' '}
                                <dd className="inline text-gray-700 dark:text-gray-300">
                                    <time dateTime="2023-31-01">January 31, 2023</time>
                                </dd>
                            </div>
                            <div className="mt-6 border-t border-gray-900/5 pt-6 sm:pr-4 dark:border-white/10">
                                <dt className="font-semibold text-gray-900 dark:text-white">From</dt>
                                <dd className="mt-2 text-gray-500 dark:text-gray-400">
                                    <span className="font-medium text-gray-900 dark:text-white">Acme, Inc.</span>
                                    <br />
                                    7363 Cynthia Pass
                                    <br />
                                    Toronto, ON N3Y 4H8
                                </dd>
                            </div>
                            <div className="mt-8 sm:mt-6 sm:border-t sm:border-gray-900/5 sm:pt-6 sm:pl-4 dark:sm:border-white/10">
                                <dt className="font-semibold text-gray-900 dark:text-white">To</dt>
                                <dd className="mt-2 text-gray-500 dark:text-gray-400">
                                    <span className="font-medium text-gray-900 dark:text-white">Tuple, Inc</span>
                                    <br />
                                    886 Walter Street
                                    <br />
                                    New York, NY 12345
                                </dd>
                            </div>
                        </dl>
                        <table className="mt-16 w-full text-left text-sm/6 whitespace-nowrap">
                            <colgroup>
                                <col className="w-full" />
                                <col />
                                <col />
                                <col />
                            </colgroup>
                            <thead className="border-b border-gray-200 text-gray-900 dark:border-white/15 dark:text-white">
                                <tr>
                                    <th scope="col" className="px-0 py-3 font-semibold">
                                        Projects
                                    </th>
                                    <th scope="col" className="hidden py-3 pr-0 pl-8 text-right font-semibold sm:table-cell">
                                        Hours
                                    </th>
                                    <th scope="col" className="hidden py-3 pr-0 pl-8 text-right font-semibold sm:table-cell">
                                        Rate
                                    </th>
                                    <th scope="col" className="py-3 pr-0 pl-8 text-right font-semibold">
                                        Price
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {invoice.items.map((item) => (
                                    <tr key={item.id} className="border-b border-gray-100 dark:border-white/10">
                                        <td className="max-w-0 px-0 py-5 align-top">
                                            <div className="truncate font-medium text-gray-900 dark:text-white">{item.title}</div>
                                            <div className="truncate text-gray-500 dark:text-gray-400">{item.description}</div>
                                        </td>
                                        <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                            {item.hours}
                                        </td>
                                        <td className="hidden py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums sm:table-cell dark:text-gray-300">
                                            {item.rate}
                                        </td>
                                        <td className="py-5 pr-0 pl-8 text-right align-top text-gray-700 tabular-nums dark:text-gray-300">
                                            {item.price}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <th scope="row" className="px-0 pt-6 pb-0 font-normal text-gray-700 sm:hidden dark:text-gray-300">
                                        Subtotal
                                    </th>
                                    <th
                                        scope="row"
                                        colSpan={3}
                                        className="hidden px-0 pt-6 pb-0 text-right font-normal text-gray-700 sm:table-cell dark:text-gray-300"
                                    >
                                        Subtotal
                                    </th>
                                    <td className="pt-6 pr-0 pb-0 pl-8 text-right text-gray-900 tabular-nums dark:text-white">
                                        {invoice.subTotal}
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row" className="pt-4 font-normal text-gray-700 sm:hidden dark:text-gray-300">
                                        Tax
                                    </th>
                                    <th
                                        scope="row"
                                        colSpan={3}
                                        className="hidden pt-4 text-right font-normal text-gray-700 sm:table-cell dark:text-gray-300"
                                    >
                                        Tax
                                    </th>
                                    <td className="pt-4 pr-0 pb-0 pl-8 text-right text-gray-900 tabular-nums dark:text-white">
                                        {invoice.tax}
                                    </td>
                                </tr>
                                <tr>
                                    <th scope="row" className="pt-4 font-semibold text-gray-900 sm:hidden dark:text-white">
                                        Total
                                    </th>
                                    <th
                                        scope="row"
                                        colSpan={3}
                                        className="hidden pt-4 text-right font-semibold text-gray-900 sm:table-cell dark:text-white"
                                    >
                                        Total
                                    </th>
                                    <td className="pt-4 pr-0 pb-0 pl-8 text-right font-semibold text-gray-900 tabular-nums dark:text-white">
                                        {invoice.total}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                </div>
            </div>
        </>
    )
}

export default ProductosTable