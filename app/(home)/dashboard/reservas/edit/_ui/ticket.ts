import { createPdf } from "@/components/createPdf";
import { numeroALetras, numeroALetras2, urlToBase64 } from "@/lib/Conversiones";

export interface DataEmpresa {
    dataempresa: {
        logo: string;
        simbolo_moneda: string;
        nombre_moneda: string;
        nombre: string;
        direccion_fiscal: string;
        id_fiscal: string;
        impuesto: number;
        pie_pagina_ticket: string;
    };
    productos: {
        precio_venta: number;
        cantidad: number;
        precio: number;
        total: number;
        codigo_barras?: string;
        productos: {
            codigo_barras: string;
            nombre: string;
        }
    }[];
    dataventas: {
        fecha: string;
        monto_total: number;
        nro_comprobante: string;
        sub_total: number;
        total_impuestos: number;
    };
    nombreComprobante: string;
    nombrecajero: string;
    dataCliente: {
        nombres: string;
        direccion: string;
        telefono: string;
        identificador_fiscal: string;
    };
    metodosPago: {
        monto: number;
        metodo: string;
        vuelto: number;
        tipo: string;
    }[];
}

// ejemplo extraido de: https://stackblitz.com/edit/stackblitz-starters-jcuher?file=src%2Futils%2Fticket.js

export const ticket = async (output: string, data: DataEmpresa) => {
    const logoempresa = await urlToBase64(
        data.dataempresa?.logo === "-"
            ? "https://i.ibb.co/TxhZ45j7/bride.png"
            : data.dataempresa?.logo
    );
    const simboloMoneda = data.dataempresa?.simbolo_moneda;
    const fechaCompleta = data.dataventas?.fecha;
    const fechaObj = new Date(fechaCompleta);
    // const textoTotal = numeroALetras(
    //     data.dataventas?.monto_total,
    //     data.dataempresa?.nombre_moneda
    // );
    const textoTotal = numeroALetras2(`${data.dataventas.monto_total}`, "soles", "sol");

    const fecha = fechaObj.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });

    const hora = fechaObj.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });

    const formasPagoTableBody = [
        [
            {
                text: "FORMA DE PAGO: " + data.metodosPago.map((item) => item.metodo).join(", "),
                style: "tTotals",
                alignment: "right",
                colSpan: 4,
                margin: [0, 4, 0, 0],
            },
            {},
            {},
            {},
        ],
        ...data.metodosPago.flatMap((item) =>
            item.tipo === "Efectivo"
                ?
                [
                    // [
                    //     {
                    //         text: `${item.tipo}: ${simboloMoneda}`,
                    //         style: "tTotals",
                    //         colSpan: 2,
                    //         border: [false, false, false, true],
                    //     },
                    //     {},
                    //     {
                    //         text: item.monto,
                    //         style: "tTotals",
                    //         colSpan: 2,
                    //         border: [false, false, false, true],
                    //     },
                    //     {},
                    // ],
                    // [
                    //     { text: `Vuelto: ${simboloMoneda}`, colSpan: 2, style: 'tTotals', border: [false, false, false, false] },
                    //     {},
                    //     {
                    //         text: `${item.vuelto}`,
                    //         style: "tProductsBody",
                    //         colSpan: 2,
                    //         alignment: "right",
                    //         margin: [0, 0, 0, 0],
                    //     },
                    //     {},
                    // ],
                ]
                :
                [
                    // [
                    //     {
                    //         text: `${item.tipo}: ${simboloMoneda}`,
                    //         style: "tTotals",
                    //         colSpan: 2,
                    //     },
                    //     {},
                    //     { text: item.monto, style: "tTotals", colSpan: 2 },
                    //     {},
                    // ],
                ]

        ),
    ];

    const productTableBody = [
        // [
        //     { text: "CÓDIGO - DESCRIPCIÓN", colSpan: 4, style: "tProductsHeader" },
        //     {},
        //     {},
        //     {},
        // ],
        [
            { text: "CANT.", style: "tProductsHeader" },
            { text: "Nombre.", style: "tProductsHeader", alignment: "center" },
            { text: "Prec/Und.", style: "tProductsHeader", alignment: "right" },
            { text: "Subtotal", style: "tProductsHeader", alignment: "right" },
        ],
        ...data.productos.flatMap((item) => [
            // [
            //     {
            //         text: `${item.productos?.codigo_barras} - ${item.productos.nombre}`,
            //         style: "tProductsBody",
            //         colSpan: 4,
            //     },
            //     {},
            //     {},
            //     {},
            // ],
            [
                { text: item.cantidad, style: "tProductsBody", alignment: "center" },
                { text: item.productos.nombre, style: "tProductsBody", alignment: "center" },
                {
                    text: item.precio_venta,
                    style: "tProductsBody",
                    alignment: "right",
                },
                { text: item.total, style: "tProductsBody", alignment: "right" },
            ],
        ]
        ),
    ];

    const content = [
        //DATOS EMPRESA
        {
            image: logoempresa, //Logo
            fit: [141.73, 56.692],
            alignment: 'center',
        },
        { text: data.dataempresa?.nombre, style: 'header', margin: [0, 10, 0, 0] },
        { text: data.dataempresa?.direccion_fiscal, style: 'header' },
        { text: data.dataempresa?.id_fiscal, style: 'header' },

        //TIPO Y NUMERO DOCUMENTO
        { text: data.nombreComprobante, style: "header", margin: [0, 10, 0, 2.25] },
        {
            text: data.dataventas?.nro_comprobante,
            style: "header",
            margin: [0, 2.25, 0, 0],
        },
        //DATOS CEBECERA FACTURAR
        // {
        //     margin: [0, 10, 0, 0],
        //     table: {
        //         widths: ['25%', '35%', '15%', '25%'],
        //         body: [
        //             [
        //                 { text: 'FECHA:', style: 'tHeaderLabel' },
        //                 { text: '2023-09-30', style: 'tHeaderValue' },
        //                 { text: 'HORA:', style: 'tHeaderLabel' },
        //                 { text: '00:45:10', style: 'tHeaderValue' },
        //             ],
        //             [
        //                 { text: 'PEDIDO:', style: 'tHeaderLabel' },
        //                 { text: 'V001-000001', style: 'tHeaderValue', colSpan: 3 },
        //                 {},
        //                 {},
        //             ],
        //             [
        //                 { text: 'PROYECTO:', style: 'tHeaderLabel' },
        //                 { text: 'P001-000001', style: 'tHeaderValue', colSpan: 3 },
        //                 {},
        //                 {},
        //             ],
        //             [
        //                 { text: 'CAJERO:', style: 'tHeaderLabel' },
        //                 { text: 'RUTH JOIN', style: 'tHeaderValue', colSpan: 3 },
        //                 {},
        //                 {},
        //             ],
        //             [
        //                 { text: 'VENDEDOR:', style: 'tHeaderLabel' },
        //                 { text: 'MARK SAM', style: 'tHeaderValue', colSpan: 3 },
        //                 {},
        //                 {},
        //             ],
        //         ],
        //     },
        //     layout: 'noBorders',
        // },
        {
            margin: [0, 10, 0, 0],
            table: {
                widths: ["25%", "35%", "15%", "25%"],
                body: [
                    [
                        { text: "FECHA:", style: "tHeaderLabel" },
                        { text: fecha, style: "tHeaderValue" },
                        { text: "HORA:", style: "tHeaderLabel" },
                        { text: hora, style: "tHeaderValue" },
                    ],
                    [
                        { text: "CAJERO:", style: "tHeaderLabel" },
                        { text: data.nombrecajero, style: "tHeaderValue", colSpan: 3 },
                        {},
                        {},
                    ],
                    //DATOS CLIENTE
                    [
                        {
                            text: "CLIENTE: ",
                            style: "tTotals",
                            alignment: "left",
                            colSpan: 4,
                            margin: [0, 6, 0, 0],
                        },
                        {},
                        {},
                        {},
                    ],
                    [
                        { text: "NOMBRES: ", style: "tClientLabel" },
                        {
                            text: data.dataCliente?.nombres || "Generico",
                            style: "tClientValue",
                            colSpan: 3,
                        },
                        {},
                        {},
                    ],
                    [
                        { text: "DOC.ID: ", style: "tClientLabel" },
                        {
                            text: data.dataCliente?.identificador_fiscal || "-",
                            style: "tClientValue",
                            colSpan: 3,
                        },
                        {},
                        {},
                    ],
                    [
                        { text: "DIRECC.: ", style: "tClientLabel" },
                        {
                            text: data.dataCliente?.direccion || "-",
                            style: "tClientValue",
                            colSpan: 3,
                        },
                        {},
                        {},
                    ],
                ],
            },
            layout: "noBorders",
        },
        //TABLA PRODUCTOS
        {
            margin: [0, 10, 0, 0],
            table: {
                widths: ['15%', '50%', '15%', '20%'],
                headerRows: 2,
                body: productTableBody,
            },
            //   layout: {
            //     hLineWidth: function (i, node) {
            //       return i === 2 ? 0.5 : 0;
            //     },
            //     vLineWidth: function (i, node) {
            //       return 0;
            //     },
            //     hLineColor: function () {
            //       return '#f2f0f0';
            //     },
            //     paddingTop: function (i, node) {
            //       return i % 2 === 0 ? 10 : 1;
            //     },
            //   },
        },
        {
            margin: [0, 10, 0, 0],
            table: {
                widths: ["25%", "35%", "15%", "25%"],
                body: [
                    //TOTAL
                    [
                        {
                            text: `SUBTOTAL: ${simboloMoneda}`,
                            style: "tTotals",
                            colSpan: 2,
                        },
                        {},
                        { text: data.dataventas?.sub_total, style: "tTotals", colSpan: 2 },
                        {},
                    ],
                    [
                        {
                            text: `I.G.V: ${simboloMoneda}`,
                            style: "tTotals",
                            colSpan: 2,
                        },
                        {},
                        {
                            text: `${data.dataventas?.total_impuestos}`,
                            style: "tTotals",
                            colSpan: 2,
                        },
                        {},
                        // {
                        //     text: data.dataventas?.total_impuestos,
                        //     style: "tTotals",
                        //     colSpan: 2,
                        // },
                        // {},
                    ],
                    [
                        { text: `DEUDA TOTAL: ${simboloMoneda}`, style: "tTotals", colSpan: 2 },
                        {},
                        { text: data.dataventas.monto_total, style: "tTotals", colSpan: 2 },
                        {},
                    ],
                    //TOTAL IMPORTE EN LETRAS
                    [
                        {
                            text: "IMPORTE EN LETRAS:",
                            style: "tTotals",
                            alignment: "left",
                            colSpan: 4,
                            margin: [0, 4, 0, 0],
                        },
                        {},
                        {},
                        {},
                    ],
                    [
                        {
                            text: textoTotal,
                            style: "tProductsBody",
                            colSpan: 4,
                        },
                        {},
                        {},
                        {},
                    ],
                    ...formasPagoTableBody,
                    //FORMAS DE PAGO
                ],
            },
            layout: "noBorders",
        },
        //NOTA DE PIE
        {
            text: data.dataempresa?.pie_pagina_ticket,
            style: 'text',
            alignment: 'justify',
            margin: [0, 5],
        },
        //QR FACTURA
        // {
        //     stack: [
        //         {
        //             qr: '20603831404|03|B002|000131|724.94|4,752.30|30/09/2023|1|70477554|v2Ez4sKStje4NiqcXiuTcmTtPwgbrqgnXpWPltJKEhk=|',
        //             fit: 115,
        //             alignment: 'center',
        //             eccLevel: 'Q',
        //             margin: [0, 10, 0, 3],
        //         },
        //         {
        //             text: 'Representación impresa del comprobante original. Consulta tu comprobante aquí:',
        //             style: 'text',
        //         },
        //         {
        //             text: 'https://x.microsoft.pse.pe/cpe/ace72300-0dfb-42d2-9ed7-0ba6e3cee01f',
        //             link: 'https://x.microsoft.pse.pe/cpe/ace72300-0dfb-42d2-9ed7-0ba6e3cee01f',
        //             style: 'link',
        //         },
        //     ],
        // },
        //QR PROYECTO
        {
            stack: [
                {
                    qr: `${data.dataempresa?.id_fiscal}|${data.dataventas?.nro_comprobante}|${data.dataventas.monto_total}|${data.dataventas?.sub_total}|${data.dataventas?.total_impuestos}|${fecha}${hora}|`,
                    fit: 115,
                    alignment: "center",
                    eccLevel: "Q",
                    margin: [0, 10, 0, 3],
                },
                {
                    text: "Representación impresa del comprobante original. Consulta tu comprobante aquí:",
                    style: "text",
                },
                {
                    text: "https://intipaccha.com/sistemahotel/",
                    link: "https://intipaccha.com/sistemahotel/",
                    style: "link",
                },
            ],
        },
    ];

    const styles = {
        header: {
            fontSize: 9,
            bold: true,
            alignment: "center",
        },
        tHeaderLabel: {
            fontSize: 8,
            alignment: "right",
        },
        tHeaderValue: {
            fontSize: 8,
            bold: true,
        },
        tProductsHeader: {
            fontSize: 8.5,
            bold: true,
        },
        tProductsBody: {
            fontSize: 9,
        },
        tTotals: {
            fontSize: 9,
            bold: true,
            alignment: "right",
        },
        tClientLabel: {
            fontSize: 8,
            alignment: "right",
        },
        tClientValue: {
            fontSize: 8,
            bold: true,
        },
        text: {
            fontSize: 8,
            alignment: "center",
        },
        link: {
            fontSize: 8,
            bold: true,
            margin: [0, 0, 0, 4],
            alignment: "center",
        },
    };

    const response = await createPdf({ content, styles }, output);
    return response;
};

export default ticket;
