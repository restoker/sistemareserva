export default function formatPrice(price: number) {
    return new Intl.NumberFormat('es-PE', {
        currency: 'PEN',
        style: "currency",
    }).format(price);
}