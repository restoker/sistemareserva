import * as pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { TDocumentDefinitions, TableCell, Alignment } from "pdfmake/interfaces";
import { Producto } from "@/interfaces";

if (pdfFonts && (pdfFonts as any).pdfMake && (pdfFonts as any).pdfMake.vfs) {
    (pdfMake as any).vfs = (pdfFonts as any).pdfMake.vfs;
} else if (pdfFonts && (pdfFonts as any).vfs) {
    (pdfMake as any).vfs = (pdfFonts as any).vfs;
}

export function generateKardexPdf(productos: Producto[]) {
    const today = new Date();
    const dateFormatted = today.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    const timeFormatted = today.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });

    const formatSoles = (amount: number) => {
        return `S/ ${ (amount || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }`;
    };

    let totalStock = 0;
    let totalValuation = 0;
    let totalEntradas = 0;
    let totalSalidas = 0;

    const tableRows: TableCell[][] = productos.map((item, index) => {
        const entradas = item.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
        const salidas = item.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
        const balanceNeto = entradas - salidas;
        const stock = item.stock || 0;
        const valuation = (item.precioCompra || 0) * stock;

        totalStock += stock;
        totalValuation += valuation;

        if (item.kardex) {
            item.kardex.forEach((k) => {
                if (k.type === "IN") totalEntradas += k.quantity || 0;
                if (k.type === "OUT") totalSalidas += k.quantity || 0;
            });
        }

        let estadoText = "Normal";
        let estadoColor = "#10b981"; // emerald

        if (stock === 0) {
            estadoText = "Agotado";
            estadoColor = "#f43f5e"; // rose
        } else if (stock <= 10) {
            estadoText = "Bajo Stock";
            estadoColor = "#f59e0b"; // amber
        }

        return [
            { text: String(index + 1), alignment: "center" as Alignment, fontSize: 9 },
            { text: item.nombre || "-", fontSize: 9, bold: true },
            { text: formatSoles(item.precioCompra || 0), alignment: "right" as Alignment, fontSize: 9 },
            { text: formatSoles(item.precioVenta || 0), alignment: "right" as Alignment, fontSize: 9 },
            { text: String(stock), alignment: "center" as Alignment, fontSize: 9, bold: true },
            { text: String(entradas), alignment: "center" as Alignment, fontSize: 9, color: "#059669" },
            { text: String(salidas), alignment: "center" as Alignment, fontSize: 9, color: "#e11d48" },
            { text: String(balanceNeto), alignment: "center" as Alignment, fontSize: 9, bold: true },
            { text: estadoText, alignment: "center" as Alignment, fontSize: 8, color: estadoColor, bold: true },
        ];
    });

    const headerRow: TableCell[] = [
        { text: "#", style: "tableHeader", alignment: "center" as Alignment },
        { text: "PRODUCTO", style: "tableHeader", alignment: "left" as Alignment },
        { text: "P. COMPRA", style: "tableHeader", alignment: "right" as Alignment },
        { text: "P. VENTA", style: "tableHeader", alignment: "right" as Alignment },
        { text: "STOCK", style: "tableHeader", alignment: "center" as Alignment },
        { text: "ENTRADAS", style: "tableHeader", alignment: "center" as Alignment },
        { text: "SALIDAS", style: "tableHeader", alignment: "center" as Alignment },
        { text: "BALANCE", style: "tableHeader", alignment: "center" as Alignment },
        { text: "ESTADO", style: "tableHeader", alignment: "center" as Alignment },
    ];

    const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        pageOrientation: "landscape",
        pageMargins: [30, 40, 30, 40],
        header: (currentPage, pageCount) => {
            return {
                columns: [
                    { text: "SOL DEL ORIENTE - SISTEMA KARDEX", fontSize: 8, color: "#71717a", margin: [30, 15, 0, 0] },
                    { text: `Página ${currentPage} de ${pageCount}`, alignment: "right" as Alignment, fontSize: 8, color: "#71717a", margin: [0, 15, 30, 0] },
                ],
            };
        },
        content: [
            // Title Header Block
            {
                columns: [
                    [
                        { text: "REPORTE GENERAL DE KARDEX Y BALANCES DE INVENTARIO", fontSize: 16, bold: true, color: "#09090b" },
                        { text: "Resumen actualizado de stock, entradas, salidas y valorización de productos", fontSize: 9, color: "#52525b", margin: [0, 2, 0, 0] },
                    ],
                    [
                        { text: `Fecha: ${dateFormatted}`, alignment: "right" as Alignment, fontSize: 9, bold: true, color: "#27272a" },
                        { text: `Hora: ${timeFormatted}`, alignment: "right" as Alignment, fontSize: 9, color: "#71717a" },
                    ],
                ],
                margin: [0, 0, 0, 15],
            },

            // Metrics Summary Cards
            {
                table: {
                    widths: ["*", "*", "*", "*"],
                    body: [
                        [
                            {
                                fillColor: "#f4f4f5",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "TOTAL PRODUCTOS", fontSize: 8, color: "#71717a", bold: true },
                                    { text: String(productos.length), fontSize: 13, bold: true, color: "#09090b", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#ecfdf5",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "VALORIZACIÓN TOTAL", fontSize: 8, color: "#047857", bold: true },
                                    { text: formatSoles(totalValuation), fontSize: 13, bold: true, color: "#047857", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#eff6ff",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "ENTRADAS / SALIDAS", fontSize: 8, color: "#1d4ed8", bold: true },
                                    { text: `+${totalEntradas}  /  -${totalSalidas}`, fontSize: 13, bold: true, color: "#1d4ed8", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#fef3c7",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "UNIDADES EN STOCK", fontSize: 8, color: "#b45309", bold: true },
                                    { text: `${totalStock} und`, fontSize: 13, bold: true, color: "#b45309", margin: [0, 2, 0, 0] },
                                ],
                            },
                        ],
                    ],
                },
                layout: "noBorders",
                margin: [0, 0, 0, 15],
            },

            // Main Kardex Table
            {
                table: {
                    headerRows: 1,
                    widths: [25, "*", 75, 75, 55, 55, 55, 65, 65],
                    body: [
                        headerRow,
                        ...tableRows,
                    ],
                },
                layout: {
                    hLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? 1 : 0.5),
                    vLineWidth: () => 0,
                    hLineColor: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? "#18181b" : "#e4e4e7"),
                    fillColor: (rowIndex: number) => {
                        if (rowIndex === 0) return "#18181b";
                        return rowIndex % 2 === 0 ? "#fafafa" : null;
                    },
                },
            },
        ],
        styles: {
            tableHeader: {
                fontSize: 8,
                bold: true,
                color: "#ffffff",
                margin: [0, 4, 0, 4],
            },
        },
    };

    pdfMake.createPdf(docDefinition).download(`Kardex_Balances_General_${today.toISOString().split("T")[0]}.pdf`);
}

export function generateMonthlyKardexPdf(productos: Producto[], targetDate: Date = new Date()) {
    const monthNames = [
        "ENERO", "FEBRERO", "MARZO", "ABRIL", "MAYO", "JUNIO",
        "JULIO", "AGOSTO", "SETIEMBRE", "OCTUBRE", "NOVIEMBRE", "DICIEMBRE"
    ];
    const monthName = monthNames[targetDate.getMonth()];
    const year = targetDate.getFullYear();

    const today = new Date();
    const dateFormatted = today.toLocaleDateString("es-PE", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
    });
    const timeFormatted = today.toLocaleTimeString("es-PE", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });

    const formatSoles = (amount: number) => {
        return `S/ ${ (amount || 0).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }`;
    };

    let totalStock = 0;
    let totalValuation = 0;
    let totalEntradasMes = 0;
    let totalSalidasMes = 0;

    const tableRows: TableCell[][] = productos.map((item, index) => {
        const stock = item.stock || 0;
        const valuation = (item.precioCompra || 0) * stock;
        totalStock += stock;
        totalValuation += valuation;

        let entradasMes = 0;
        let salidasMes = 0;

        if (item.kardex && Array.isArray(item.kardex)) {
            item.kardex.forEach((k) => {
                if (!k.createdAt) return;
                const d = new Date(k.createdAt);
                if (d.getMonth() === targetDate.getMonth() && d.getFullYear() === targetDate.getFullYear()) {
                    if (k.type === "IN") entradasMes += k.quantity || 0;
                    if (k.type === "OUT") salidasMes += k.quantity || 0;
                }
            });
        }

        totalEntradasMes += entradasMes;
        totalSalidasMes += salidasMes;
        const balanceMes = entradasMes - salidasMes;

        let estadoText = "Normal";
        let estadoColor = "#10b981";

        if (stock === 0) {
            estadoText = "Agotado";
            estadoColor = "#f43f5e";
        } else if (stock <= 10) {
            estadoText = "Bajo Stock";
            estadoColor = "#f59e0b";
        }

        return [
            { text: String(index + 1), alignment: "center" as Alignment, fontSize: 9 },
            { text: item.nombre || "-", fontSize: 9, bold: true },
            { text: formatSoles(item.precioCompra || 0), alignment: "right" as Alignment, fontSize: 9 },
            { text: String(stock), alignment: "center" as Alignment, fontSize: 9, bold: true },
            { text: String(entradasMes), alignment: "center" as Alignment, fontSize: 9, color: "#059669" },
            { text: String(salidasMes), alignment: "center" as Alignment, fontSize: 9, color: "#e11d48" },
            { text: String(balanceMes), alignment: "center" as Alignment, fontSize: 9, bold: true },
            { text: estadoText, alignment: "center" as Alignment, fontSize: 8, color: estadoColor, bold: true },
        ];
    });

    const headerRow: TableCell[] = [
        { text: "#", style: "tableHeader", alignment: "center" as Alignment },
        { text: "PRODUCTO", style: "tableHeader", alignment: "left" as Alignment },
        { text: "P. COMPRA", style: "tableHeader", alignment: "right" as Alignment },
        { text: "STOCK ACTUAL", style: "tableHeader", alignment: "center" as Alignment },
        { text: `ENTRADAS (${monthName})`, style: "tableHeader", alignment: "center" as Alignment },
        { text: `SALIDAS (${monthName})`, style: "tableHeader", alignment: "center" as Alignment },
        { text: "BALANCE MES", style: "tableHeader", alignment: "center" as Alignment },
        { text: "ESTADO STOCK", style: "tableHeader", alignment: "center" as Alignment },
    ];

    const docDefinition: TDocumentDefinitions = {
        pageSize: "A4",
        pageOrientation: "landscape",
        pageMargins: [30, 40, 30, 40],
        header: (currentPage, pageCount) => {
            return {
                columns: [
                    { text: `SOL DEL ORIENTE - BALANCES DE KARDEX (${monthName} ${year})`, fontSize: 8, color: "#71717a", margin: [30, 15, 0, 0] },
                    { text: `Página ${currentPage} de ${pageCount}`, alignment: "right" as Alignment, fontSize: 8, color: "#71717a", margin: [0, 15, 30, 0] },
                ],
            };
        },
        content: [
            // Title Header Block
            {
                columns: [
                    [
                        { text: `REPORTE DE BALANCES DE KARDEX - MES DE ${monthName} ${year}`, fontSize: 16, bold: true, color: "#09090b" },
                        { text: `Resumen mensual de movimientos y balance neto registrado en ${monthName.toLowerCase()} ${year}`, fontSize: 9, color: "#52525b", margin: [0, 2, 0, 0] },
                    ],
                    [
                        { text: `Fecha: ${dateFormatted}`, alignment: "right" as Alignment, fontSize: 9, bold: true, color: "#27272a" },
                        { text: `Hora: ${timeFormatted}`, alignment: "right" as Alignment, fontSize: 9, color: "#71717a" },
                    ],
                ],
                margin: [0, 0, 0, 15],
            },

            // Metrics Summary Cards
            {
                table: {
                    widths: ["*", "*", "*", "*"],
                    body: [
                        [
                            {
                                fillColor: "#f4f4f5",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "PRODUCTOS REGISTRADOS", fontSize: 8, color: "#71717a", bold: true },
                                    { text: String(productos.length), fontSize: 13, bold: true, color: "#09090b", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#ecfdf5",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "ENTRADAS DEL MES", fontSize: 8, color: "#047857", bold: true },
                                    { text: `+${totalEntradasMes} und`, fontSize: 13, bold: true, color: "#047857", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#fef2f2",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "SALIDAS DEL MES", fontSize: 8, color: "#b91c1c", bold: true },
                                    { text: `-${totalSalidasMes} und`, fontSize: 13, bold: true, color: "#b91c1c", margin: [0, 2, 0, 0] },
                                ],
                            },
                            {
                                fillColor: "#eff6ff",
                                margin: [8, 6, 8, 6],
                                stack: [
                                    { text: "BALANCE NETO MES", fontSize: 8, color: "#1d4ed8", bold: true },
                                    { text: `${totalEntradasMes - totalSalidasMes >= 0 ? "+" : ""}${totalEntradasMes - totalSalidasMes} und`, fontSize: 13, bold: true, color: "#1d4ed8", margin: [0, 2, 0, 0] },
                                ],
                            },
                        ],
                    ],
                },
                layout: "noBorders",
                margin: [0, 0, 0, 15],
            },

            // Main Kardex Table
            {
                table: {
                    headerRows: 1,
                    widths: [25, "*", 75, 75, 75, 75, 75, 75],
                    body: [
                        headerRow,
                        ...tableRows,
                    ],
                },
                layout: {
                    hLineWidth: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? 1 : 0.5),
                    vLineWidth: () => 0,
                    hLineColor: (i: number, node: any) => (i === 0 || i === 1 || i === node.table.body.length ? "#18181b" : "#e4e4e7"),
                    fillColor: (rowIndex: number) => {
                        if (rowIndex === 0) return "#18181b";
                        return rowIndex % 2 === 0 ? "#fafafa" : null;
                    },
                },
            },
        ],
        styles: {
            tableHeader: {
                fontSize: 8,
                bold: true,
                color: "#ffffff",
                margin: [0, 4, 0, 4],
            },
        },
    };

    pdfMake.createPdf(docDefinition).download(`Kardex_Balances_Mensual_${monthName}_${year}.pdf`);
}
