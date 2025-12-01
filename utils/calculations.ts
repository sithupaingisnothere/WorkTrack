import { DaySchedule, DayResult, MonthTotals } from '../types';

export const minutesToHm = (totalMinutes: number): string => {
  if (totalMinutes <= 0) return "0h 0m";
  const h = Math.floor(totalMinutes / 60);
  const m = Math.floor(totalMinutes % 60);
  return `${h}h ${m}m`;
};

export const minutesToDecimal = (totalMinutes: number): string => {
  if (totalMinutes <= 0) return "0.0";
  return (totalMinutes / 60).toFixed(2);
};

export const calculateDay = (day: DaySchedule): DayResult => {
  if (!day.isActive || !day.startTime || !day.endTime) {
    return { totalMinutes: 0, isValid: false };
  }

  const [startH, startM] = day.startTime.split(':').map(Number);
  const [endH, endM] = day.endTime.split(':').map(Number);

  const startTotal = startH * 60 + startM;
  const endTotal = endH * 60 + endM;
  const breakM = parseInt(day.breakMinutes) || 0;

  // Handle cases where end time is the next day (e.g., 23:00 to 01:00)
  let diff = endTotal - startTotal;
  if (diff < 0) {
    diff += 1440;
  }

  const workedMinutes = Math.max(0, diff - breakM);

  return {
    totalMinutes: workedMinutes,
    isValid: true
  };
};

export const calculateMonth = (schedule: DaySchedule[]): MonthTotals => {
  return schedule.reduce((acc, day) => {
    const result = calculateDay(day);
    return {
      totalMinutes: acc.totalMinutes + result.totalMinutes,
      daysWorked: acc.daysWorked + (result.totalMinutes > 0 ? 1 : 0)
    };
  }, { totalMinutes: 0, daysWorked: 0 });
};