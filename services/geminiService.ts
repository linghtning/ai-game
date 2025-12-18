import { GoogleGenAI, Type, Schema } from "@google/genai";
import { BossConfig, PatternType } from "../types";
import { DEFAULT_BOSS_CONFIG } from "../constants";

const apiKey = process.env.API_KEY || '';

// Define the schema for the JSON output
const bossSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "A creative name for the boss entity" },
    description: { type: Type.STRING, description: "A short flavor text describing the boss's theme" },
    visualColor: { type: Type.STRING, description: "Hex color code for the boss (e.g. #FF0000)" },
    hp: { type: Type.INTEGER, description: "Hit points for the boss (default around 3000-8000)" },
    phases: {
      type: Type.ARRAY,
      description: "A list of combat phases the boss cycles through",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the attack pattern" },
          duration: { type: Type.INTEGER, description: "Duration in frames (60fps). Usually 180-600." },
          patternType: { 
            type: Type.STRING, 
            enum: [PatternType.SPIRAL, PatternType.CIRCLE, PatternType.SPREAD, PatternType.RANDOM, PatternType.AIMED],
            description: "The logic used to spawn bullets."
          },
          bulletColor: { type: Type.STRING, description: "Hex color for bullets" },
          bulletSpeed: { type: Type.NUMBER, description: "Speed of bullets (2-10)" },
          bulletSize: { type: Type.NUMBER, description: "Radius of bullets (3-10)" },
          fireRate: { type: Type.INTEGER, description: "Frames between shots (lower is faster). 3-60." },
          density: { type: Type.INTEGER, description: "Number of bullets per shot event." },
          spinSpeed: { type: Type.NUMBER, description: "For SPIRAL: degrees to rotate per frame." },
          spreadAngle: { type: Type.NUMBER, description: "For SPREAD: total angle of the cone in degrees." },
        },
        required: ["name", "duration", "patternType", "bulletColor", "bulletSpeed", "fireRate", "density"]
      }
    }
  },
  required: ["name", "description", "visualColor", "phases", "hp"]
};

export const generateBossFromPrompt = async (userPrompt: string): Promise<BossConfig> => {
  if (!apiKey) {
    console.warn("No API Key found, using default boss.");
    return DEFAULT_BOSS_CONFIG as any;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    const systemPrompt = `
    You are a game designer for a Bullet Hell (Danmaku) game. 
    Your job is to create a boss configuration based on the user's thematic description.
    
    Guidelines:
    - Make the boss challenging but fair.
    - 'fireRate' determines difficulty. 5 is insane, 60 is easy.
    - 'density' determines how many bullets spawn at once.
    - Match colors to the theme (e.g. Ice = cyan/white, Fire = red/orange, Matrix = green).
    - Create 3-5 distinct phases.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: bossSchema
      }
    });

    const jsonText = response.text;
    if (!jsonText) throw new Error("Empty response from AI");

    const data = JSON.parse(jsonText);
    return data as BossConfig;

  } catch (error) {
    console.error("Failed to generate boss:", error);
    // Fallback to a modified default boss so the user can still play
    return {
      ...DEFAULT_BOSS_CONFIG,
      name: "Glitch (AI Error)",
      description: "The AI connection was severed. Fighting emergency backup."
    } as any;
  }
};