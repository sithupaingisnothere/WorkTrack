import React, { useState, useMemo, useEffect } from 'react';
import { DayRow } from './components/DayRow';
import { DaySchedule } from './types';
import { calculateMonth, minutesToDecimal, minutesToHm } from './utils/calculations';
import { RotateCcw, Briefcase, Sparkles, X, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { analyzeSchedule } from './services/geminiService';

// Constants for Dropdowns
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const YEARS = Array.from({ length: 23 }, (_, i) => 2023 + i); // 2023 to 2045

const App: React.FC = () => {
  // Date Selection State
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());

  // Data State: Record<YYYY-MM-DD, DaySchedule>
  // This stores user input for any date they access.
  const [scheduleData, setScheduleData] = useState<Record<string, DaySchedule>>({});

  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Generate the list of days for the current view
  const currentDays = useMemo(() => {
    const daysInMonth = new Date(selectedYear, selectedMonth + 1, 0).getDate();
    const days: DaySchedule[] = [];

    for (let i = 1; i <= daysInMonth; i++) {
      const dateObj = new Date(selectedYear, selectedMonth, i);
      
      // Create ID: YYYY-MM-DD
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      const dateId = `${y}-${m}-${d}`;

      const dayOfWeek = dateObj.getDay(); // 0 = Sun, 1 = Mon
      // const isWeekend = dayOfWeek === 0 || dayOfWeek === 6; // Logic available but not used for auto-select anymore

      // Formatting labels
      const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'long' });
      const dayLabel = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

      // Check if we have existing data for this day, otherwise default
      const existingData = scheduleData[dateId];

      if (existingData) {
        days.push(existingData);
      } else {
        days.push({
          id: dateId,
          date: dateId,
          dayLabel,
          dayName,
          isActive: false, // Default ALL days to inactive/unchecked
          startTime: '', // Default to empty
          endTime: '',   // Default to empty
          breakMinutes: '0',
        });
      }
    }
    return days;
  }, [selectedYear, selectedMonth, scheduleData]);

  // Update a single day
  const handleDayChange = (id: string, field: keyof DaySchedule, value: string | boolean) => {
    setScheduleData(prev => {
      // Find the day in currentDays to get the full object if it wasn't in state yet
      const dayToUpdate = currentDays.find(d => d.id === id);
      if (!dayToUpdate) return prev;

      return {
        ...prev,
        [id]: {
          ...dayToUpdate,
          [field]: value
        }
      };
    });
    
    // Clear AI analysis on change
    if (aiAnalysis && field !== 'isActive') {
      setAiAnalysis(null);
    }
  };

  const handleResetMonth = () => {
    if(window.confirm(`Clear all entries for ${MONTHS[selectedMonth]} ${selectedYear}?`)) {
      setScheduleData(prev => {
        const newState = { ...prev };
        currentDays.forEach(day => {
          delete newState[day.id];
        });
        return newState;
      });
      setAiAnalysis(null);
    }
  };

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeSchedule(currentDays);
      setAiAnalysis(result);
    } catch (error) {
      alert("Could not generate AI analysis. Please check your API configuration.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const totals = useMemo(() => calculateMonth(currentDays), [currentDays]);

  const handlePrevMonth = () => {
    if (selectedMonth === 0) {
      setSelectedMonth(11);
      setSelectedYear(y => Math.max(2023, y - 1));
    } else {
      setSelectedMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (selectedMonth === 11) {
      setSelectedMonth(0);
      setSelectedYear(y => Math.min(2045, y + 1));
    } else {
      setSelectedMonth(m => m + 1);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans pb-12">
      {/* Header - Z-Index 40 to stay on top */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg text-white">
               <Briefcase size={20} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 hidden sm:block">WorkTrack Monthly</h1>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-100 rounded-lg p-1">
            <button onClick={handlePrevMonth} className="p-1.5 hover:bg-white rounded-md text-slate-500 transition-shadow shadow-sm hover:shadow">
              <ChevronLeft size={16} />
            </button>
            
            <div className="flex items-center gap-2 px-2">
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(Number(e.target.value))}
                className="bg-transparent text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                {MONTHS.map((m, i) => <option key={i} value={i}>{m}</option>)}
              </select>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(Number(e.target.value))}
                className="bg-transparent text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>

            <button onClick={handleNextMonth} className="p-1.5 hover:bg-white rounded-md text-slate-500 transition-shadow shadow-sm hover:shadow">
              <ChevronRight size={16} />
            </button>
          </div>

          <button 
            onClick={handleResetMonth}
            className="flex items-center gap-2 text-xs font-medium text-slate-500 hover:text-red-600 transition-colors px-3 py-1.5 rounded-md hover:bg-slate-100"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">Clear Month</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Schedule Inputs */}
          <div className="lg:col-span-8 space-y-6">
            {/* Removed overflow-hidden from parent to avoid sticky clipping issues */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200">
              
              {/* Month Header - Sticky Top 16 (4rem = 64px) - Z-Index 30 */}
              <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/95 backdrop-blur-sm sticky top-16 z-30 rounded-t-xl shadow-sm">
                <h2 className="font-semibold text-slate-700 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-indigo-500" />
                  {MONTHS[selectedMonth]} {selectedYear}
                </h2>
                <span className="text-xs font-medium text-slate-500 bg-white border border-slate-200 px-2 py-1 rounded-full shadow-sm">
                  {totals.daysWorked} days active
                </span>
              </div>

              <div className="divide-y divide-slate-100 bg-white rounded-b-xl">
                {currentDays.map(day => {
                   const isWeekend = day.dayName === 'Saturday' || day.dayName === 'Sunday';
                   return (
                    <DayRow 
                      key={day.id} 
                      day={day} 
                      onChange={handleDayChange}
                      isWeekend={isWeekend}
                    />
                   );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Summary & Tools */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Summary Card */}
            <div className="bg-slate-900 text-white rounded-xl shadow-lg border border-slate-800 p-6 sticky top-24 z-10">
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-6">Monthly Totals</h3>
              
              <div className="space-y-8">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-6xl font-black text-white tracking-tight">
                      {minutesToDecimal(totals.totalMinutes)}
                    </span>
                    <span className="text-xl text-slate-400 font-medium">hrs</span>
                  </div>
                  <p className="text-sm text-slate-400 font-medium mt-2">
                    {minutesToHm(totals.totalMinutes)} total duration
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-800">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-sm text-slate-400">Monthly Progress</span>
                   </div>
                   {/* Progress bar normalized to ~160 hours (4 weeks * 40h) just for visualization */}
                   <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                      <div 
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${Math.min(100, (totals.totalMinutes / (160 * 60)) * 100)}%` }}
                      ></div>
                   </div>
                   <p className="text-xs text-slate-500 mt-2 text-right">Based on standard 160h month</p>
                </div>

                 {/* AI Insights Button */}
                <div className="pt-6 border-t border-slate-800">
                  {!aiAnalysis ? (
                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing || totals.totalMinutes === 0}
                      className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed group shadow-lg shadow-indigo-900/20"
                    >
                      {isAnalyzing ? (
                         <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      ) : (
                        <Sparkles className="w-4 h-4 group-hover:scale-110 transition-transform" />
                      )}
                      <span>{isAnalyzing ? 'Analyzing...' : 'Analyze Month'}</span>
                    </button>
                  ) : (
                    <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 animate-fade-in relative">
                      <button 
                        onClick={() => setAiAnalysis(null)} 
                        className="absolute top-2 right-2 text-slate-500 hover:text-slate-300"
                      >
                        <X size={14} />
                      </button>
                      <h4 className="text-indigo-400 font-semibold text-sm flex items-center gap-2 mb-2">
                        <Sparkles className="w-3 h-3" />
                        AI Analysis
                      </h4>
                      <div className="text-sm text-slate-300 leading-relaxed prose prose-invert prose-sm max-w-none">
                         <div dangerouslySetInnerHTML={{ __html: aiAnalysis.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white">$1</strong>').replace(/\n/g, '<br />') }} />
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

export default App;