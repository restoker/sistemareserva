import Image from "next/image";
import LoginForm from "./_ui/LoginForm";
import Footer from "@/components/Footer";
import { auth } from "@/server/auth";
import { redirect } from "next/navigation";

export default async function Login() {

    const session = await auth();
    const user = session?.user;
    if (user) {
        redirect('/dashboard/');
    }

    return (
        <>
            <div
                className="flex min-h-svh w-full items-center justify-end overflow-hidden bg-content1 p-2 sm:p-4 lg:p-8 relative"
            >
                <div className="absolute h-dvh w-dvw bg-zinc-950/50 z-0" />
                <video autoPlay loop muted className="absolute top-0 left-0 h-full w-full object-cover object-center z-0">
                    {/* <source src="https://cdn.cosmos.so/cec67a21-a469-4154-ad07-b9571d48a1b1.mp4" type="video/mp4" /> */}
                    <source src="https://cdn.cosmos.so/548fec9b-bb87-4b0c-8499-ef9a4359d263.mp4" type="video/mp4" />
                </video>
                {/* Brand Logo */}
                <div className="absolute left-10 top-10">
                    <div className="flex items-center">
                        <Image width={0} height={0} sizes='100vw' src="/img/logo.svg" alt="Logo" className='h-20 w-auto' />
                        <p className="font-medium text-white">Hotel Sol Del Oriente</p>
                    </div>
                </div>
                {/* Testimonial */}
                <div className="absolute bottom-10 left-10 hidden md:block mix-blend-difference">
                    <p className="max-w-xl text-white">
                        <span className="font-bold text-3xl text-white">“</span>
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc eget augue nec massa
                        volutpat aliquet.
                        <span className="font-bold text-3xl text-white">”</span>
                    </p>
                </div>
                {/* Login Form */}
                <div className="flex w-full max-w-sm flex-col gap-4 rounded-large bg-zinc-900/50 backdrop-blur-2xl px-8 pb-10 pt-6 shadow-small">
                    <LoginForm />
                </div>
            </div>
            <Footer />
        </>
    );
}
