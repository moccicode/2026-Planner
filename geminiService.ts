
import { GoogleGenAI, Type } from "@google/genai";
import { Priority } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeTask = async (taskTitle: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze this task: "${taskTitle}". Break it down into actionable subtasks, estimate total time, and provide 2 productivity tips.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          subtasks: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          estimated_time: { type: Type.STRING },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["subtasks", "estimated_time", "tips"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const suggestTasksForGoal = async (goal: string) => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Goal: "${goal}". Generate a list of 5 concrete tasks to achieve this goal.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            priority: { type: Type.STRING, enum: Object.values(Priority) },
            category: { type: Type.STRING }
          },
          required: ["title", "priority", "category"]
        }
      }
    }
  });

  return JSON.parse(response.text);
};
