
import React, { useState } from 'react';

interface CalendarProps {
  onDateSelect: (date: string) => void;
  selectedDate: string;
}

const Calendar2026: React.FC<CalendarProps> = ({ onDateSelect, selectedDate }) => {
  const [currentMonth, setCurrentMonth] = useState(0); // 0 = Jan, 11 = Dec
  const year = 2026;

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const daysInMonth = (month: number, year: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (month: number, year: number) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentMonth(prev => (prev === 0 ? 11 : prev - 1));
  const nextMonth = () => setCurrentMonth(prev => (prev === 11 ? 0 : prev + 1));

  const renderDays = () => {
    const totalDays = daysInMonth(currentMonth, year);
    const startDay = firstDayOfMonth(currentMonth, year);
    const days = [];

    // Fill empty slots for previous month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="h-10 w-10"></div>);
    }

    // Fill actual days
    for (let d = 1; d <= totalDays; d++) {
      const dateStr = `${year}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isSelected = selectedDate === dateStr;
      
      days.push(
        <button
          key={d}
          onClick={() => onDateSelect(dateStr)}
          className={`h-10 w-10 flex items-center justify-center rounded-full text-sm font-medium transition-all
            ${isSelected 
              ? 'bg-rose-400 text-white shadow-lg scale-110' 
              : 'text-slate-600 hover:bg-rose-50 hover:text-rose-500'}`}
        >
          {d}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="bg-white p-6 rounded-3xl shadow-xl shadow-rose-100 border border-rose-100 overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <button onClick={prevMonth} className="p-2 text-rose-300 hover:text-rose-500 transition-colors">
          <i className="fas fa-chevron-left"></i>
        </button>
        <div className="text-center">
          <h3 className="text-lg font-bold text-slate-800">{monthNames[currentMonth]}</h3>
          <p className="text-xs font-bold text-rose-300 tracking-widest">{year}</p>
        </div>
        <button onClick={nextMonth} className="p-2 text-rose-300 hover:text-rose-500 transition-colors">
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(day => (
          <div key={day} className="h-8 flex items-center justify-center text-[10px] font-black text-rose-200 uppercase tracking-tighter">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {renderDays()}
      </div>

      <div className="mt-6 p-3 bg-rose-50 rounded-2xl flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-rose-400">
          <i className="fas fa-heart text-xs"></i>
        </div>
        <p className="text-[10px] text-rose-400 font-bold leading-tight">
          Every day is a new start.<br/>Make it lovely! ✨
        </p>
      </div>
    </div>
  );
};

export default Calendar2026;
