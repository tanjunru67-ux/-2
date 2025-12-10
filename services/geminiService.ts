import { GoogleGenAI, Type, Schema } from "@google/genai";
import { HandData } from "../types";

// Initialize Gemini Client
// @ts-ignore - process.env.API_KEY is injected by the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    gesture: {
      type: Type.STRING,
      enum: ["OPEN", "CLOSED", "NONE"],
      description: "OPEN if hand is open/fingers spread (Unleash/Chaos). CLOSED if hand is a fist (Form Tree). NONE if no hand detected.",
    },
    position: {
      type: Type.OBJECT,
      properties: {
        x: { type: Type.NUMBER, description: "Horizontal position from -1 (left) to 1 (right)" },
        y: { type: Type.NUMBER, description: "Vertical position from -1 (bottom) to 1 (top)" },
      },
      required: ["x", "y"],
    },
  },
  required: ["gesture", "position"],
};

export const analyzeGesture = async (base64Image: string): Promise<HandData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          { inlineData: { mimeType: "image/jpeg", data: base64Image } },
          { text: "Analyze the hand gesture and position in this image. Keep it strict." },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        systemInstruction: "You are a low-latency gesture detector. Identify if a hand is clearly OPEN (fingers splayed) or CLOSED (fist). If unsure or no hand, return NONE. Estimate center of hand X/Y coordinates normalized -1 to 1."
      },
    });

    const text = response.text;
    if (!text) return { gesture: 'NONE', position: { x: 0, y: 0 } };
    
    return JSON.parse(text) as HandData;
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    return { gesture: 'NONE', position: { x: 0, y: 0 } };
  }
};
