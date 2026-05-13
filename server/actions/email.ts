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
        //TODO: styling the email

        html: `
            <!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
            <html dir="ltr" lang="es">
                <head>
                    <meta content="width=device-width" name="viewport" />
                    <meta content="text/html; charset=UTF-8" http-equiv="Content-Type" />
                    <meta name="x-apple-disable-message-reformatting" />
                    <meta content="IE=edge" http-equiv="X-UA-Compatible" />
                    <meta name="x-apple-disable-message-reformatting" />
                    <meta content="telephone=no,address=no,email=no,date=no,url=no" name="format-detection" />
                </head>
                <body style="background-color:#ffffff">
                    <!--$--><!--html--><!--head-->
                    <div
                    style="display:none;overflow:hidden;line-height:1px;opacity:0;max-height:0;max-width:0"
                    data-skip-in-text="true"
                    >
                    Tu código de autorización para Hotel Sol del Oriente es ${token}.
                    <div>
                    
                    </div>
                    </div>
                    <!--body-->
                    <table border="0" width="100%" cellpadding="0" cellspacing="0" role="presentation" align="center">
                    <tbody>
                        <tr>
                        <td
                            style="font-family:-apple-system, BlinkMacSystemFont, &#x27;Segoe UI&#x27;, &#x27;Roboto&#x27;, &#x27;Oxygen&#x27;, &#x27;Ubuntu&#x27;, &#x27;Cantarell&#x27;, &#x27;Fira Sans&#x27;, &#x27;Droid Sans&#x27;, &#x27;Helvetica Neue&#x27;, sans-serif;font-size:1em;min-height:100%;line-height:155%;background-color:#ffffff"
                        >
                            <table
                            align="center"
                            width="100%"
                            border="0"
                            cellpadding="0"
                            cellspacing="0"
                            role="presentation"
                            style="max-width:600px;align:center;width:100%;color:#000000;background-color:#ffffff;padding-top:0px;padding-right:0px;padding-bottom:0px;padding-left:0px;border-radius:0px;border-color:#000000;line-height:155%"
                            >
                            <tbody>
                                <tr style="width:100%">
                                <td>
                                    <h1
                                    style="margin:0;padding:0;font-size:2.25em;line-height:1.44em;padding-top:0.389em;font-weight:600"
                                    >
                                    <span style="color:#5b8e52">Hotel sol del oriente</span>
                                    </h1>
                                    <p style="margin:0;padding:0;font-size:15px;padding-top:0.5em;padding-bottom:0.5em">
                                    <em><strong>Tiene un codigo de autorización</strong></em>
                                    </p>
                                    <p
                                    style="margin:0;padding:0;font-size:23px;padding-top:0.5em;padding-bottom:0.5em;letter-spacing:1px;text-align:center"
                                    >
                                    <em>código: </em>
                                    </p>
                                    <h2
                                    style="margin:0;padding:0;font-size:1.8em;line-height:1.44em;padding-top:0.389em;font-weight:600;background-color:#646161;text-align:center"
                                    >
                                    <span style="color:#ffffff"><strong>${token}</strong></span>
                                    </h2>
                                    <p
                                    style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em;text-align:center"
                                    >
                                    <br />
                                    </p>
                                </td>
                                </tr>
                            </tbody>
                            </table>
                        </td>
                        </tr>
                    </tbody>
                    </table>
                    <!--/$-->
                </body>
            </html>
        `,

    })
    if (error) return console.log(error);
    if (data) return data;
}