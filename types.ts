export interface DaySchedule {
  id: string; // Format: YYYY-MM-DD
  date: string;
  dayLabel: string; // e.g., "Mon, Jan 1"
  dayName: string; // e.g., "Monday"
  isActive: boolean;
  startTime: string;
  endTime: string;
  breakMinutes: string;
}

export interface DayResult {
  totalMinutes: number;
  isValid: boolean;
}

export interface MonthTotals {
  totalMinutes: number;
  daysWorked: number;
}