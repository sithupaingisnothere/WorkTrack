import React, { useRef } from 'react';
import { DaySchedule, DayResult } from '../types';
import { calculateDay, minutesToHm } from '../utils/calculations';
import { Coffee, AlertCircle } from 'lucide-react';

interface DayRowProps {
  day: DaySchedule;
  onChange: (id: string, field: keyof DaySchedule, value: string | boolean) => void;
  isWeekend: boolean;
}

export const DayRow: React.FC<DayRowProps> = ({ day, onChange, isWeekend }) => {
  const result: DayResult = calculateDay(day);
  const breakRef = useRef<HTMLInputElement>(null);
  
  const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'startTime' | 'endTime') => {
    onChange(day.id, field, e.target.value);
  };

  const handleBreakChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    onChange(day.id, 'breakMinutes', val);
  };

  const toggleActive = () => {
    onChange(day.id, 'isActive', !day.isActive);
  };

  return (
    <div className={`group relative z-10 transition-all duration-200 border-b border-slate-200 last:border-0 p-3 
      ${!day.isActive ? 'bg-slate-50' : 'bg-white hover:bg-slate-50'}
      ${isWeekend ? (day.isActive ? 'bg-indigo-50/30' : 'bg-slate-100/50') : ''}
    `}>
      <div className="flex flex-col md:flex-row items-center gap-3">
        
        {/* Day Label & Toggle - Clickable Area */}
        <div 
          className="flex items-center gap-3 w-full md:w-40 cursor-pointer" 
          onClick={!day.isActive ? toggleActive : undefined}
        >
          <input 
            type="checkbox" 
            checked={day.isActive} 
            onChange={toggleActive}
            // Stop propagation so clicking the row text doesn't trigger checkbox twice if handled by parent div
            onClick={(e) => e.stopPropagation()}
            className="w-5 h-5 text-blue-600 rounded focus:ring-blue-500 border-slate-300 cursor-pointer shadow-sm flex-shrink-0"
          />
          <div className="flex flex-col select-none">
            <span className={`font-semibold text-sm ${day.isActive ? 'text-slate-900' : 'text-slate-400 group-hover:text-slate-600 transition-colors'}`}>
              {day.dayLabel}
            </span>
            <span className="text-xs text-slate-400 font-medium hidden md:inline-block">
              {day.dayName}
            </span>
          </div>
        </div>

        {/* Inputs Container */}
        <div className={`flex flex-wrap items-center gap-2 flex-1 transition-opacity ${!day.isActive ? 'opacity-40 pointer-events-none' : 'opacity-100'}`}>
          
          <div className="relative group/input">
            <input
              type="time"
              value={day.startTime}
              onChange={(e) => handleTimeChange(e, 'startTime')}
              className="px-2 py-2 border-2 border-slate-300 rounded-md text-base font-bold text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-36 shadow-sm cursor-pointer [color-scheme:light]"
              aria-label={`${day.dayLabel} Start Time`}
            />
          </div>

          <span className="text-slate-400 font-bold hidden md:inline">-</span>

          <div className="relative group/input">
            <input
              type="time"
              value={day.endTime}
              onChange={(e) => handleTimeChange(e, 'endTime')}
              className="px-2 py-2 border-2 border-slate-300 rounded-md text-base font-bold text-slate-900 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none w-36 shadow-sm cursor-pointer [color-scheme:light]"
              aria-label={`${day.dayLabel} End Time`}
            />
          </div>

          <div className="relative group/input ml-0 md:ml-4">
            <div 
              className="absolute inset-y-0 left-0 pl-2 flex items-center cursor-pointer z-10"
              onClick={() => breakRef.current?.focus()}
            >
              <Coffee className="h-4 w-4 text-slate-500 hover:text-amber-600 transition-colors" />
            </div>
            <input
              ref={breakRef}
              type="text"
              placeholder="0"
              value={day.breakMinutes}
              onChange={handleBreakChange}
              className="pl-8 pr-2 py-2 border-2 border-slate-300 rounded-md text-base font-bold text-slate-900 bg-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none w-24 shadow-sm"
              maxLength={3}
              aria-label="Break Minutes"
            />
          </div>
        </div>

        {/* Daily Stats */}
        {day.isActive && (day.startTime || day.endTime) && (
          <div className="flex items-center gap-4 w-full md:w-auto md:justify-end mt-2 md:mt-0 pl-8 md:pl-0">
            <div className="flex flex-col items-end min-w-[80px]">
              <span className="font-black text-slate-800 text-xl leading-none">
                {minutesToHm(result.totalMinutes)}
              </span>
              <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                Total
              </span>
            </div>
            
             {!result.isValid && day.startTime && day.endTime && (
                <div className="text-red-500 flex items-center gap-1 text-sm font-medium">
                  <AlertCircle className="w-4 h-4" /> Error
                </div>
             )}
          </div>
        )}
      </div>
    </div>
  );
};
