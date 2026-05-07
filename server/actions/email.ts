import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API);

export const sendTwoFactorTokenByEmail = async (
    email: string,
    token: string
) => {
    const { data, error } = await resend.emails.send({
        from: "HotelSolDelOrienteCusco@resend.dev",
        to: email,
        subject: "HotelSolOriente - Código de confirmación",
        html: `<p>Tu código de confirmación es: ${token}</p>`,
    })
    if (error) return console.log(error);
    if (data) return data;
}