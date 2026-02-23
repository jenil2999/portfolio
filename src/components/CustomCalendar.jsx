import React, { useState, useRef, useEffect } from 'react';
import { RiCalendarLine, RiArrowLeftSLine, RiArrowRightSLine } from 'react-icons/ri';
import { motion, AnimatePresence } from 'framer-motion';

const CustomCalendar = ({ value, onChange, label }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef(null);
    const [currentDate, setCurrentDate] = useState(value ? new Date(value) : new Date());

    // Formatting helper
    const formatDate = (date) => {
        return date.toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric'
        });
    };

    const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const handleDateSelect = (day) => {
        const selected = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        // Preserve current time if value exists
        if (value) {
            const oldDate = new Date(value);
            selected.setHours(oldDate.getHours(), oldDate.getMinutes());
        }
        onChange(selected.toISOString());
        setIsOpen(false);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const days = [];
    const totalDays = daysInMonth(currentDate.getFullYear(), currentDate.getMonth());
    const startOffset = firstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

    for (let i = 0; i < startOffset; i++) {
        days.push(<div key={`empty-${i}`} className="h-8 w-8" />);
    }

    for (let i = 1; i <= totalDays; i++) {
        const isSelected = value &&
            new Date(value).getDate() === i &&
            new Date(value).getMonth() === currentDate.getMonth() &&
            new Date(value).getFullYear() === currentDate.getFullYear();

        days.push(
            <button
                key={i}
                onClick={() => handleDateSelect(i)}
                className={`h-8 w-8 rounded-lg text-xs font-medium transition-all cursor-pointer ${isSelected ? 'bg-white text-black' : 'text-white/60 hover:bg-white/10 hover:text-white'}`}
            >
                {i}
            </button>
        );
    }

    return (
        <div className="relative" ref={containerRef}>
            <label className="text-[11px] font-bold uppercase tracking-wider text-white/40 ml-1">{label || 'Date'}</label>
            <button
                type="button"
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-white/5 border border-white/10 hover:border-white/20 text-white text-sm transition-all cursor-pointer"
            >
                <RiCalendarLine className="text-white/20" size={16} />
                <span>{value ? formatDate(new Date(value)) : 'Select Date'}</span>
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 top-[calc(100%+8px)] z-[100] w-72 p-5 rounded-lg bg-[#0d0d0d] border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-2xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-sm font-bold text-white px-2">
                                {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                            </span>
                            <div className="flex gap-1">
                                <button onClick={handlePrevMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white cursor-pointer transition-colors">
                                    <RiArrowLeftSLine size={18} />
                                </button>
                                <button onClick={handleNextMonth} className="p-1.5 rounded-lg hover:bg-white/10 text-white/40 hover:text-white cursor-pointer transition-colors">
                                    <RiArrowRightSLine size={18} />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-1 mb-2">
                            {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                                <div key={d} className="h-8 w-8 flex items-center justify-center text-[10px] font-bold text-white/20 uppercase">
                                    {d}
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-7 gap-1">
                            {days}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default CustomCalendar;
