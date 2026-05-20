
export function ConvertirCapitalize(input: string) {
    return (input.charAt(0).toUpperCase() + input.slice(1).toLowerCase());
}
export function ConvertirMinusculas(input: string) {
    return input.toLowerCase()
}
export function FormatearNumeroDinero(numero: number, currency: string, iso: string) {
    if (currency === undefined) {
        return;
    }
    const esiso = "es-" + iso
    const numeroconvertido = numero.toLocaleString(esiso, { style: "currency", currency: `${currency}` })
    return numeroconvertido
}

export const urlToBase64 = async (imageUrl: string) => {
    const response = await fetch(imageUrl)
    const blob = await response.blob()
    const reader = new FileReader()
    return new Promise((resolve, reject) => {
        reader.onloadend = () => {
            resolve(reader.result)
        }
        reader.onerror = reject;
        reader.readAsDataURL(blob)
    })
}

export const svgToBase64 = async (svgUrl: string) => {
    //   convert url svg to base64
    const response = await fetch(svgUrl)
    const blob = await response.blob()
    const reader = new FileReader()
    return new Promise((resolve, reject) => {
        reader.onloadend = () => {
            resolve(reader.result)
        }
        reader.onerror = reject;
        reader.readAsDataURL(blob)
    })
}

export function numeroALetras(num: number, nombreMoneda: string) {
    const unidades = ["", "UNO", "DOS", "TRES", "CUATRO", "CINCO", "SEIS", "SIETE", "OCHO", "NUEVE"];
    const decenas = ["", "", "VEINTE", "TREINTA", "CUARENTA", "CINCUENTA", "SESENTA", "SETENTA", "OCHENTA", "NOVENTA"];
    const especiales: { [key: number]: string } = {
        10: "DIEZ", 11: "ONCE", 12: "DOCE", 13: "TRECE", 14: "CATORCE", 15: "QUINCE",
        16: "DIECISÉIS", 17: "DIECISIETE", 18: "DIECIOCHO", 19: "DIECINUEVE",
        20: "VEINTE"
    };

    const [entero, decimal] = num.toFixed(2).split(".");
    const n = parseInt(entero, 10);

    let texto = "";
    if (n === 0) texto = "CERO";
    else if (n < 10) texto = unidades[n];
    else if (n < 21) texto = especiales[n];
    else {
        const dec = Math.floor(n / 10);
        const uni = n % 10;
        texto = decenas[dec];
        if (uni > 0) texto += " Y " + unidades[uni];
    }

    return `SON: ${texto} CON ${decimal}/100 ${nombreMoneda}`;


}

export const numeroALetrasSoft = (num: number) => {
    const unidades = ['', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
    const decenas = ['diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve'];
    const decenasMas = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
    const centenas = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seisientos', 'setecientos', 'ochocientos', 'novecientos'];

    if (num === 0) return 'cero';

    function convertirBloque(n: number) {
        let texto = '';
        if (n >= 100) {
            texto += centenas[Math.floor(n / 100)] + ' ';
            n %= 100;
        }

        if (n >= 10 && n <= 19) {
            texto += decenas[n - 10];
        } else if (n >= 20 && n <= 99) {
            texto += decenasMas[Math.floor(n / 10)];
            if (n % 10 !== 0) texto += ' y ';
            texto += unidades[n % 10];
        } else if (n > 0 && n < 10) {
            texto += unidades[n];
        }
        return texto.trim();
    }

    // Adaptar según el tamaño del número (Ejemplo estructurado para miles)
    if (num >= 1000 && num < 2000) {
        return 'mil ' + convertirBloque(num % 1000);
    } else if (num >= 2000 && num < 1000000) {
        return convertirBloque(Math.floor(num / 1000)) + ' mil ' + convertirBloque(num % 1000);
    } else {
        return convertirBloque(num);
    }
}

/** numeroALetras2  */

// Opciones de configuración: Al llamar a la función numeroALetras, puedes pasar 4 argumentos principales:
// cantidad: El número a evaluar (ej. 345.20).
// monedaPlural: Nombre de la moneda en plural (por defecto: "pesos").
// monedaSingular: Nombre de la moneda en singular (por defecto: "peso").
// monedaFem: Booleano, true si la moneda es femenina (ej. true para usar "una" en vez de "un") o false para masculina.

// Ejemplos de uso en consola:
// console.log(numeroALetras(1524.50, "soles", "sol")); 
// -> "MIL QUINIENTOS VEINTICUATRO soles CON CINCUENTA CÉNTIMOS"

// console.log(numeroALetras(1.01, "euros", "euro")); 
// -> "UN euro CON UN CÉNTIMO"

// console.log(numeroALetras(500.00, "dólares", "dólar")); 
// -> "QUINIENTOS dólares CON CERO CÉNTIMOS"

export const numeroALetras2 = (cantidad: string, monedaPlural = 'pesos', monedaSingular = 'peso', monedaFem = false) => {
    const unidades = (num: number) => {
        switch (num) {
            case 1: return monedaFem ? "UNA" : "UN";
            case 2: return "DOS";
            case 3: return "TRES";
            case 4: return "CUATRO";
            case 5: return "CINCO";
            case 6: return "SEIS";
            case 7: return "SIETE";
            case 8: return "OCHO";
            case 9: return "NUEVE";
        }
        return "";
    };

    const decenas = (num: number) => {
        let decena = Math.floor(num / 10);
        let unidad = num - (decena * 10);
        switch (decena) {
            case 1:
                switch (unidad) {
                    case 0: return "DIEZ";
                    case 1: return "ONCE";
                    case 2: return "DOCE";
                    case 3: return "TRECE";
                    case 4: return "CATORCE";
                    case 5: return "QUINCE";
                    default: return "DIECI" + unidades(unidad);
                }
            case 2:
                switch (unidad) {
                    case 0: return "VEINTE";
                    default: return "VEINTI" + unidades(unidad);
                }
            case 3: return unidad === 0 ? "TREINTA" : "TREINTA Y " + unidades(unidad);
            case 4: return unidad === 0 ? "CUARENTA" : "CUARENTA Y " + unidades(unidad);
            case 5: return unidad === 0 ? "CINCUENTA" : "CINCUENTA Y " + unidades(unidad);
            case 6: return unidad === 0 ? "SESENTA" : "SESENTA Y " + unidades(unidad);
            case 7: return unidad === 0 ? "SETENTA" : "SETENTA Y " + unidades(unidad);
            case 8: return unidad === 0 ? "OCHENTA" : "OCHENTA Y " + unidades(unidad);
            case 9: return unidad === 0 ? "NOVENTA" : "NOVENTA Y " + unidades(unidad);
            case 0: return unidades(unidad);
        }
    };

    const centenas = (num: number): string => {
        let centenas = Math.floor(num / 100);
        let resto = num - (centenas * 100);
        switch (centenas) {
            case 1:
                if (resto > 0) return "CIENTO " + decenas(resto);
                return "CIEN";
            case 2: return "DOSCIENTOS " + decenas(resto);
            case 3: return "TRESCIENTOS " + decenas(resto);
            case 4: return "CUATROCIENTOS " + decenas(resto);
            case 5: return "QUINIENTOS " + decenas(resto);
            case 6: return "SEISCIENTOS " + decenas(resto);
            case 7: return "SETECIENTOS " + decenas(resto);
            case 8: return "OCHOCIENTOS " + decenas(resto);
            case 9: return "NOVECIENTOS " + decenas(resto);
        }
        return decenas(resto) as string;
    };

    const seccion = (num: number, divisor: number, strSingular: string, strPlural: string) => {
        let cientos = Math.floor(num / 100);
        let resto = num - (cientos * 100);
        let letras = "";
        if (cientos > 0) letras = centenas(num);
        if (resto > 0) letras = centenas(num);
        if (num === 1) return letras + " " + strSingular;
        if (num > 0) return letras + " " + strPlural;
        return "";
    };

    const miles = (num: number) => {
        let divisor = 1000;
        let cientos = Math.floor(num / divisor);
        let resto = num - (cientos * divisor);
        let strMiles = seccion(cientos, divisor, "MIL", "MIL");
        let strResto = centenas(resto);
        if (strMiles === "") return strResto;
        return strMiles + " " + strResto;
    };

    const millones = (num: number) => {
        let divisor = 1000000;
        let cientos = Math.floor(num / divisor);
        let resto = num - (cientos * divisor);
        let strMillones = seccion(cientos, divisor, "UN MILLÓN", "MILLONES");
        let strMiles = miles(resto);
        if (strMillones === "") return strMiles;
        return strMillones + " " + strMiles;
    };

    const data = parseFloat(cantidad).toFixed(2).split('.');
    const ent = parseInt(data[0]);
    const dec = parseInt(data[1]); // Convertido a entero para manejarlo numéricamente

    let theCentenas = millones(ent);
    if (theCentenas === "") theCentenas = "CERO";
    let moneda = ent === 1 ? monedaSingular : monedaPlural;

    // Lógica para formatear la parte de los céntimos
    let textoCentimos = "";
    if (dec > 0) {
        let sufijoCentimos = dec === 1 ? "CÉNTIMO" : "CÉNTIMOS";
        // Convertimos los decimales a letras usando la misma lógica de centenas/decenas
        textoCentimos = ` CON ${centenas(dec)} ${sufijoCentimos}`;
    } else {
        textoCentimos = ` CON CERO CÉNTIMOS`;
    }

    return `${theCentenas} ${moneda}${textoCentimos}`.trim();
}
