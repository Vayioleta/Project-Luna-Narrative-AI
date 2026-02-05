
import React, { useState, useCallback } from 'react';
import { GameState, Choice, Personality, PhysicalTraits, WorldContext } from './types';
import { generateNextScene } from './services/geminiService';
import { audioService } from './services/audioService';
import { getGeminiApiKey, setGeminiApiKey } from './services/apiKeyStore';
import AffectionBar from './components/AffectionBar';
import DialogueBox from './components/DialogueBox';
import SetupWizard from './components/SetupWizard';

const SCENE_FALLBACK = "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTkyMCIgaGVpZ2h0PSIxMDgwIiB2aWV3Qm94PSIwIDAgMTkyMCAxMDgwIiBmaWxsPSJub25lIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxOTIwIiBoZWlnaHQ9IjEwODAiIGZpbGw9IiMxNjIxM2UiLz48L3N2Zz4=";

const INITIAL_STATE: GameState = {
  affection: 50,
  memories: [],
  history: [],
  currentScene: null,
  day: 1,
  timeOfDay: 'Mañana',
  personality: 'Misteriosa',
  physicalTraits: { hairColor: 'Plateado', eyeColor: 'Violeta', height: 'Media', proportions: 'Esbelta' },
  worldContext: 'Universidad Moderna',
  assets: { scenes: {} }
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [showSetup, setShowSetup] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [apiReady, setApiReady] = useState<boolean>(() => !!getGeminiApiKey());
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [apiKeyPersist, setApiKeyPersist] = useState(false);

  const triggerNextStep = useCallback(async (currentState: GameState, choice: Choice | null) => {
    setIsLoading(true);
    try {
      const newScene = await generateNextScene(currentState, choice ? choice.text : null);
      audioService.setMood(newScene.emotion);

      setGameState(prev => ({
        ...prev,
        day: prev.timeOfDay === 'Noche' ? prev.day + 1 : prev.day,
        timeOfDay: (prev.timeOfDay === 'Mañana' ? 'Tarde' : prev.timeOfDay === 'Tarde' ? 'Atardecer' : prev.timeOfDay === 'Atardecer' ? 'Noche' : 'Mañana') as any,
        affection: Math.min(100, Math.max(0, prev.affection + newScene.affectionChange)),
        memories: [...prev.memories, newScene.newMemory],
        currentScene: newScene,
        history: [...prev.history, 
          ...(choice ? [{ role: 'user' as const, content: choice.text }] : []),
          { role: 'model' as const, content: newScene.lunaLine }
        ]
      }));
    } catch (error) { console.error(error); } finally { setIsLoading(false); }
  }, []);

  const handleSetupComplete = (personality: Personality, physicalTraits: PhysicalTraits, worldContext: WorldContext, scenes: Record<string, string>) => {
    const updatedState = { ...gameState, personality, physicalTraits, worldContext, assets: { scenes } };
    setGameState(updatedState);
    setShowSetup(false);
    setGameStarted(true);
    triggerNextStep(updatedState, null);
    audioService.init();
    audioService.toggle();
    setIsMuted(false);
  };

  const handleApiKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const key = apiKeyInput.trim();
    if (!key) return;
    setGeminiApiKey(key, apiKeyPersist);
    setApiReady(true);
    setApiKeyInput('');
  };

  return (
    <div className="h-screen w-full bg-black flex flex-col items-center justify-center relative overflow-hidden text-white">
      {!apiReady && (
        <div className="absolute inset-0 z-[100] bg-slate-950 flex flex-col items-center justify-center p-6">
          <div className="w-full max-w-md animate-fade-in">
            <h2 className="font-ui text-teal-400 text-sm tracking-[0.3em] uppercase mb-2">Configuración</h2>
            <p className="text-white/70 text-sm mb-6">
              La API Key de Gemini se usa solo en tu navegador y no se envía a ningún otro servidor.
            </p>
            <form onSubmit={handleApiKeySubmit} className="space-y-4">
              <input
                type="password"
                value={apiKeyInput}
                onChange={e => setApiKeyInput(e.target.value)}
                placeholder="Pega tu API Key de Gemini"
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-pink-500 focus:outline-none font-ui text-sm"
                autoComplete="off"
              />
              <label className="flex items-center gap-2 text-sm text-white/60 cursor-pointer">
                <input
                  type="checkbox"
                  checked={apiKeyPersist}
                  onChange={e => setApiKeyPersist(e.target.checked)}
                  className="rounded border-white/20"
                />
                Recordar en este navegador
              </label>
              <button
                type="submit"
                disabled={!apiKeyInput.trim()}
                className="w-full py-4 bg-pink-600 hover:bg-pink-500 disabled:opacity-30 rounded-xl font-ui font-bold tracking-widest uppercase transition-all"
              >
                Continuar
              </button>
            </form>
          </div>
        </div>
      )}

      {showSetup && <SetupWizard onComplete={handleSetupComplete} apiReady={apiReady} />}

      {!gameStarted && !showSetup ? (
        <div className="h-full w-full flex items-center justify-center bg-slate-950 relative overflow-hidden">
          <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_center,_#3b0764_0%,#020617_100%)]"></div>
          <div className="relative z-10 flex flex-col items-center gap-12 animate-fade-in text-center px-4">
            <div className="flex flex-col items-center">
              <h2 className="text-sm font-ui tracking-[1em] text-teal-400 uppercase mb-4 opacity-70">Sincronización Neural</h2>
              <h1 className="text-8xl md:text-[160px] font-vn-serif font-black tracking-tighter text-white drop-shadow-[0_0_50px_rgba(236,72,153,0.6)] leading-none select-none">LUNA</h1>
              <div className="w-32 h-1 bg-gradient-to-r from-transparent via-pink-500 to-transparent mt-16"></div>
            </div>
            <button onClick={() => setShowSetup(true)} className="px-16 py-6 bg-pink-600 hover:bg-pink-500 rounded-2xl font-ui font-bold tracking-[0.4em] uppercase transition-all shadow-2xl active:scale-95">Inicializar Sujeto</button>
          </div>
        </div>
      ) : gameStarted ? (
        <>
          <div className="absolute inset-0 z-0 bg-slate-900 transition-all duration-1000">
            {gameState.currentScene && (
              <img src={gameState.assets.scenes[gameState.currentScene.emotion.toLowerCase()] || SCENE_FALLBACK} 
                className={`w-full h-full object-cover transition-all duration-1000 ${isLoading ? 'opacity-40 blur-md scale-105' : 'opacity-100'}`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/95"></div>
          </div>
          <div className="absolute top-6 left-6 z-50 flex items-center gap-4">
            <div className="bg-black/60 backdrop-blur-2xl border border-white/10 px-6 py-2 rounded-full text-white shadow-2xl flex items-center gap-4">
              <span className="text-pink-500 font-bold font-ui text-xs tracking-[0.2em]">DÍA {gameState.day}</span>
              <span className="opacity-60 text-[10px] uppercase font-ui tracking-widest">{gameState.timeOfDay}</span>
            </div>
            <button onClick={() => { audioService.toggle(); setIsMuted(!isMuted); }} className="w-10 h-10 flex items-center justify-center bg-black/60 border border-white/10 rounded-full text-white">{isMuted ? '🔇' : '🎵'}</button>
          </div>
          <AffectionBar value={gameState.affection} />
          {gameState.currentScene && <DialogueBox name="Luna" text={gameState.currentScene.lunaLine} choices={gameState.currentScene.choices} onChoice={(c) => triggerNextStep(gameState, c)} isLoading={isLoading} />}
        </>
      ) : null}
    </div>
  );
};

export default App;
