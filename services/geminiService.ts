import { GoogleGenAI } from "@google/genai";
import { DaySchedule } from "../types";
import { calculateMonth, calculateDay, minutesToHm } from "../utils/calculations";

export const analyzeSchedule = async (schedule: DaySchedule[]) => {
  // Move API Key access inside the function scope to avoid "process is not defined" errors 
  // during initial module evaluation in browser environments.
  const apiKey = process.env.API_KEY || '';

  if (!apiKey) {
    throw new Error("API Key is missing. Please configure process.env.API_KEY.");
  }

  const activeDays = schedule.filter(d => d.isActive && d.startTime && d.endTime);
  const monthTotals = calculateMonth(schedule);
  
  // Format data for the prompt - Summary only to save tokens, detailed list might be too long for 30 days
  const activeCount = activeDays.length;
  const totalStr = minutesToHm(monthTotals.totalMinutes);

  const prompt = `
    Analyze this monthly work schedule data:
    
    Total Worked Hours: ${totalStr}
    Days Worked: ${activeCount}
    
    Provide a brief, friendly, and professional assessment of this monthly schedule.
    1. Is this a heavy, light, or standard workload for a month?
    2. Give one specific productivity or well-being tip.
    3. Keep it under 80 words.
    4. Use Markdown for formatting (bolding key terms).
  `;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to analyze schedule.");
  }
};