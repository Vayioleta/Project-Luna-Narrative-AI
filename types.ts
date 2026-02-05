
export enum Emotion {
  NEUTRAL = 'Neutral',
  HAPPY = 'Happy',
  BLUSH = 'Blush',
  SAD = 'Sad',
  ANGRY = 'Angry',
  SURPRISED = 'Surprised'
}

export type Location = 'universidad' | 'parque' | 'cafeteria' | 'calle' | 'habitacion' | 'biblioteca';

export type Personality = 'Misteriosa' | 'Alegre' | 'Fría' | 'Dulce' | 'Tsundere';

export interface PhysicalTraits {
  hairColor: string;
  eyeColor: string;
  height: 'Pequeña' | 'Media' | 'Alta';
  proportions: 'Esbelta' | 'Atlética' | 'Curvilínea';
}

export type WorldContext = 'Universidad Moderna' | 'Ciudad Cyberpunk' | 'Fantasía Medieval' | 'Mansión Gótica' | 'Estación Espacial';

export interface Choice {
  text: string;
  id: string;
}

export interface SceneData {
  narrative: string;
  lunaLine: string;
  emotion: Emotion;
  location: Location;
  choices: Choice[];
  affectionChange: number;
  newMemory: string;
}

export interface GameState {
  affection: number;
  memories: string[];
  history: { role: 'user' | 'model', content: string }[];
  currentScene: SceneData | null;
  day: number;
  timeOfDay: 'Mañana' | 'Tarde' | 'Atardecer' | 'Noche';
  personality: Personality;
  physicalTraits: PhysicalTraits;
  worldContext: WorldContext;
  assets: {
    scenes: Record<string, string>;
  };
}
