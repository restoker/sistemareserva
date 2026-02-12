'use client'

import { Bars3Icon, MagnifyingGlassIcon } from '@heroicons/react/20/solid'
import { ChevronDownIcon } from '@heroicons/react/16/solid'
import GeneralInfo from './GeneralInfo'

const secondaryNavigation = [
    { name: 'Account', href: '#', current: true },
    { name: 'Notifications', href: '#', current: false },
    { name: 'Billing', href: '#', current: false },
    { name: 'Teams', href: '#', current: false },
    { name: 'Integrations', href: '#', current: false },
]

const GeneralFormEmpresa = () => {
    return (
        <>
            <div>
                <div className="">
                    {/* Sticky search header */}
                    {/* <div className="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-x-6 border-b border-gray-200 bg-white px-4 shadow-xs sm:px-6 lg:px-8 dark:border-white/5 dark:bg-gray-900 dark:shadow-none">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="-m-2.5 p-2.5 text-gray-900 xl:hidden dark:text-white"
                        >
                            <span className="sr-only">Open sidebar</span>
                            <Bars3Icon aria-hidden="true" className="size-5" />
                        </button>

                        <div className="flex flex-1 gap-x-4 self-stretch lg:gap-x-6">
                            <form action="#" method="GET" className="grid flex-1 grid-cols-1">
                                <input
                                    name="search"
                                    placeholder="Search"
                                    aria-label="Search"
                                    className="col-start-1 row-start-1 block size-full bg-transparent pl-8 text-base text-gray-900 outline-hidden placeholder:text-gray-400 sm:text-sm/6 dark:text-white dark:placeholder:text-gray-500"
                                />
                                <MagnifyingGlassIcon
                                    aria-hidden="true"
                                    className="pointer-events-none col-start-1 row-start-1 size-5 self-center text-gray-400 dark:text-gray-500"
                                />
                            </form>
                        </div>
                    </div> */}
                    <main>
                        <h1 className="sr-only">Su empresa</h1>
                        <header className="border-b border-gray-200 dark:border-white/5">
                            {/* Secondary navigation */}
                            <nav className="flex overflow-x-auto py-4">
                                <ul
                                    role="list"
                                    className="flex min-w-full flex-none gap-x-6 px-4 text-sm/6 font-semibold text-gray-500 sm:px-6 lg:px-8 dark:text-gray-400"
                                >
                                    {secondaryNavigation.map((item) => (
                                        <li key={item.name}>
                                            <a href={item.href} className={item.current ? 'text-indigo-600 dark:text-indigo-400' : ''}>
                                                {item.name}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>
                        </header>

                        {/* Settings forms */}
                        <div className="divide-y divide-gray-200 dark:divide-white/10">
                            <div className="grid max-w-7xl grid-cols-1 gap-x-8 gap-y-10 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
                                <div>
                                    <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">Su empresa</h2>
                                    <p className="mt-1 text-sm/6 text-gray-500 dark:text-gray-400">
                                        Ingrese los datos genrales de su empresa.
                                    </p>
                                </div>
                                <GeneralInfo />
                            </div>

                            <div className="grid max-w-7xl grid-cols-1 gap-x-8 gap-y-10 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
                                <div>
                                    <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">Change password</h2>
                                    <p className="mt-1 text-sm/6 text-gray-500 dark:text-gray-400">
                                        Update your password associated with your account.
                                    </p>
                                </div>

                                <form className="md:col-span-2">
                                    <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:max-w-xl sm:grid-cols-6">
                                        <div className="col-span-full">
                                            <label
                                                htmlFor="current-password"
                                                className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                                            >
                                                Current password
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    id="current-password"
                                                    name="current_password"
                                                    type="password"
                                                    autoComplete="current-password"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                                                />
                                            </div>
                                        </div>

                                        <div className="col-span-full">
                                            <label
                                                htmlFor="new-password"
                                                className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                                            >
                                                New password
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    id="new-password"
                                                    name="new_password"
                                                    type="password"
                                                    autoComplete="new-password"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                                                />
                                            </div>
                                        </div>

                                        <div className="col-span-full">
                                            <label
                                                htmlFor="confirm-password"
                                                className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                                            >
                                                Confirm password
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    id="confirm-password"
                                                    name="confirm_password"
                                                    type="password"
                                                    autoComplete="new-password"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 flex">
                                        <button
                                            type="submit"
                                            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:shadow-none dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-500"
                                        >
                                            Save
                                        </button>
                                    </div>
                                </form>
                            </div>

                            <div className="grid max-w-7xl grid-cols-1 gap-x-8 gap-y-10 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
                                <div>
                                    <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">Log out other sessions</h2>
                                    <p className="mt-1 text-sm/6 text-gray-500 dark:text-gray-400">
                                        Please enter your password to confirm you would like to log out of your other sessions across all of
                                        your devices.
                                    </p>
                                </div>

                                <form className="md:col-span-2">
                                    <div className="grid grid-cols-1 gap-x-6 gap-y-8 sm:max-w-xl sm:grid-cols-6">
                                        <div className="col-span-full">
                                            <label
                                                htmlFor="logout-password"
                                                className="block text-sm/6 font-medium text-gray-900 dark:text-white"
                                            >
                                                Your password
                                            </label>
                                            <div className="mt-2">
                                                <input
                                                    id="logout-password"
                                                    name="password"
                                                    type="password"
                                                    autoComplete="current-password"
                                                    className="block w-full rounded-md bg-white px-3 py-1.5 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-indigo-500"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 flex">
                                        <button
                                            type="submit"
                                            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:bg-indigo-500 dark:shadow-none dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-500"
                                        >
                                            Log out other sessions
                                        </button>
                                    </div>
                                </form>
                            </div>

                            <div className="grid max-w-7xl grid-cols-1 gap-x-8 gap-y-10 px-4 py-16 sm:px-6 md:grid-cols-3 lg:px-8">
                                <div>
                                    <h2 className="text-base/7 font-semibold text-gray-900 dark:text-white">Delete account</h2>
                                    <p className="mt-1 text-sm/6 text-gray-500 dark:text-gray-400">
                                        No longer want to use our service? You can delete your account here. This action is not reversible.
                                        All information related to this account will be deleted permanently.
                                    </p>
                                </div>

                                <form className="flex items-start md:col-span-2">
                                    <button
                                        type="submit"
                                        className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 dark:bg-red-500 dark:shadow-none dark:hover:bg-red-400"
                                    >
                                        Yes, delete my account
                                    </button>
                                </form>
                            </div>
                        </div>
                    </main>
                </div>
            </div>
        </>
    )
}

export default GeneralFormEmpresa