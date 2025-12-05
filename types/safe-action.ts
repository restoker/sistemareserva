import { createSafeActionClient } from "next-safe-action";
import { headers } from "next/headers";
// import { auth } from "../../server/auth";

export const actionClient = createSafeActionClient().use(async ({ next, ctx }) => {

    const ip = (await headers()).get("x-forwarded-for");
    const userAgent = (await headers()).get("user-agent");
    // const session = auth();
    // console.log(session);

    // if (!session) {
    //     throw new Error("Session not found!");
    // }

    return next({
        ctx: {
            ip,
            userAgent,
        },
    });
    // const session = cookies().get("session")?.value;

    // const userId = await getUserIdFromSessionId(session);

    // if (!userId) {
    //     throw new Error("Session is not valid!");
    // }

    // return next({ ctx: { userId } });
    // return next({ ctx: { session: 'hola :D' } });
});