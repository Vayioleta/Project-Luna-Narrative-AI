
import { GoogleGenAI, Type } from "@google/genai";
import { Emotion, SceneData, GameState, Location, Personality, PhysicalTraits, WorldContext } from "../types";
import { getGeminiApiKey } from "./apiKeyStore";

const getAI = () => {
  const key = getGeminiApiKey();
  if (!key) throw new Error("API Key no configurada. Introduce tu API Key de Gemini en la pantalla de configuración.");
  return new GoogleGenAI({ apiKey: key });
};

const SCENE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    narrative: { type: Type.STRING },
    lunaLine: { type: Type.STRING },
    emotion: { type: Type.STRING, enum: Object.values(Emotion) },
    location: { type: Type.STRING, enum: ['universidad', 'parque', 'cafeteria', 'calle', 'habitacion', 'biblioteca'] },
    choices: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: { text: { type: Type.STRING }, id: { type: Type.STRING } },
        required: ["text", "id"]
      }
    },
    affectionChange: { type: Type.NUMBER },
    newMemory: { type: Type.STRING }
  },
  required: ["narrative", "lunaLine", "emotion", "location", "choices", "affectionChange", "newMemory"]
};

export async function generateNextScene(
  state: GameState,
  playerChoiceText: string | null
): Promise<SceneData> {
  const ai = getAI();
  const phys = state.physicalTraits;
  const systemInstruction = `Eres el Director de Juego de "Luna". 
    Contexto Mundial: ${state.worldContext}. 
    Luna: 19 años, personalidad ${state.personality}. 
    Físico: Cabello ${phys.hairColor}, ojos ${phys.eyeColor}, altura ${phys.height}, complexión ${phys.proportions}.
    Manten el tono del mundo ${state.worldContext} en las descripciones.`;

  const prompt = playerChoiceText 
    ? `Jugador elige: "${playerChoiceText}". Genera la siguiente escena.`
    : `Inicio. Presenta a Luna en el contexto ${state.worldContext}.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { systemInstruction, responseMimeType: "application/json", responseSchema: SCENE_SCHEMA }
    });
    return JSON.parse(response.text || '{}') as SceneData;
  } catch (error) {
    console.error("Error narrativa:", error);
    return {
      narrative: "El sistema parpadea...",
      lunaLine: "Perdona, la conexión es inestable.",
      emotion: Emotion.NEUTRAL,
      location: 'universidad',
      choices: [{ text: "Reintentar", id: "retry" }],
      affectionChange: 0,
      newMemory: "Falla técnica."
    };
  }
}

export async function generateFullSceneImage(
  emotion: Emotion,
  location: Location,
  personality: Personality,
  traits: PhysicalTraits,
  worldContext: WorldContext
): Promise<string> {
  const ai = getAI();

  const contextStyles: Record<WorldContext, string> = {
    'Universidad Moderna': 'Modern slice of life anime style, soft lighting, realistic university campus',
    'Ciudad Cyberpunk': 'Cyberpunk aesthetic, neon lights, rainy night, high-tech background, futuristic fashion',
    'Fantasía Medieval': 'Fantasy RPG style, magical particles, ancient castle or forest, ornate clothing',
    'Mansión Gótica': 'Dark gothic style, Victorian aesthetics, candle light, moody atmosphere',
    'Estación Espacial': 'Sci-fi aesthetic, sleek metal, star view from windows, futuristic jumpsuit'
  };

  const fullPrompt = `Masterpiece Anime Art. A 19-year-old girl named Luna.
    PHYSICAL: ${traits.hairColor} hair, ${traits.eyeColor} eyes, ${traits.height} height, ${traits.proportions} proportions.
    EMOTION: ${emotion}.
    CONTEXT: ${contextStyles[worldContext]}.
    LOCATION: ${location}.
    Vibrant colors, high detail, cinematic composition, consistent character design.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: fullPrompt }]
      },
      config: {
        imageConfig: { aspectRatio: "16:9" }
      }
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    for (const part of parts) {
      if (part.inlineData) {
        const base64_data = part.inlineData.data;
        const image_url = `data:image/png;base64,${base64_data}`;
        return image_url;
      }
    }
    throw new Error("La API no devolvió imagen. Revisa que el modelo gemini-2.5-flash-image esté disponible para tu API key.");
  } catch (error) {
    console.error("Error imagen:", error);
    throw error;
  }
}
