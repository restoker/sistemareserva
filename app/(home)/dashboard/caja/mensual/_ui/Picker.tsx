'use client';
import { reporteMesSChema } from '@/types/reporte-mes-schema';
import { Calendar, DatePicker } from '@heroui/react'
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useState, useRef, useEffect } from "react";

interface MonthYear {
    month: number; // 0-11
    year: number;
}

const Picker = () => {

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<MonthYear>({
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
    });
    const [panelYear, setPanelYear] = useState<number>(new Date().getFullYear());

    const containerRef = useRef<HTMLDivElement>(null);

    const months: string[] = [
        "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
        "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
    ];

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleMonthSelect = (monthIndex: number): void => {
        setSelected({ month: monthIndex, year: panelYear });
        setIsOpen(false);
    };

    const formatDisplay = (): string => {
        return `${months[selected.month]} ${selected.year}`;
    };

    // const form = useForm<z.infer<typeof reporteMesSChema>>({
    //     resolver: zodResolver(reporteMesSChema),
    //     defaultValues: {
    //         fecha: '',
    //         month: new Date().getMonth() + 1,
    //         year: new Date().getFullYear(),
    //     },
    // });
    return (
        <div className='flex justify-center mt-10'>
            <div className="relative w-64 font-sans text-slate-800" ref={containerRef}>
                {/* Trigger Input */}
                <label className="block text-sm font-medium text-slate-50 mb-1">
                    Seleccione Mes y Año
                </label>
                <button
                    type="button"
                    onClick={() => {
                        setIsOpen(!isOpen);
                        setPanelYear(selected.year); // Reset navigation view to current selected year
                    }}
                    className="w-full flex items-center justify-between px-4 py-2 bg-zinc-900 border border-zinc-700 rounded-lg text-left focus:outline-none focus:border-zinc-500"
                >
                    <span className="text-zinc-200">{formatDisplay()}</span>
                    <svg className="w-5 h-5 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </button>

                {/* Popover Panel */}
                {isOpen && (
                    <div data-ui="picker-popover" className="absolute z-10 mt-2 w-full bg-zinc-900 border border-zinc-700 rounded-xl p-4">

                        {/* Header Navigation */}
                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
                            <button
                                type="button"
                                onClick={() => setPanelYear((prev) => prev - 1)}
                                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            <span className="text-lg font-bold text-zinc-200 tracking-wide">
                                {panelYear}
                            </span>

                            <button
                                type="button"
                                onClick={() => setPanelYear((prev) => prev + 1)}
                                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>

                        {/* Month Selection Grid */}
                        <div className="grid grid-cols-3 gap-2">
                            {months.map((month, index) => {
                                const isSelected = selected.month === index && selected.year === panelYear;
                                const isCurrentMonth = new Date().getMonth() === index && new Date().getFullYear() === panelYear;

                                return (
                                    <button
                                        key={month}
                                        type="button"
                                        onClick={() => handleMonthSelect(index)}
                                        className={`py-2.5 text-sm font-medium rounded-lg transition-colors ${isSelected
                                            ? "bg-zinc-100 text-zinc-950 font-semibold"
                                            : isCurrentMonth
                                                ? "bg-zinc-800 text-zinc-200 border border-zinc-700"
                                                : "text-zinc-400 hover:bg-zinc-800"
                                            }`}
                                    >
                                        {month}
                                    </button>
                                );
                            })}
                        </div>

                    </div>
                )}
            </div>
        </div>
    )
}

export default Picker