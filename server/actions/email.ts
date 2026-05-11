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
        //TODO: create a html email similar to twitch
        html: `
        <div>
            <h1>HotelSolOriente - Código de confirmación</h1>
            <p>Tu código de confirmación es: 
                <span style="font-weight: bold;">${token}</span>
            </p>
        </div>
        `,

    })
    if (error) return console.log(error);
    if (data) return data;
}