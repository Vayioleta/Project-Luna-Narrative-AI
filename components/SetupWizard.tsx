import React, { useState } from 'react';
import { Emotion, Location, Personality, PhysicalTraits, WorldContext } from '../types';
import { generateFullSceneImage } from '../services/geminiService';

function format_image_error(err: unknown): string {
  const raw = typeof err === 'object' && err !== null && (err as { error?: { code?: number; message?: string } }).error
    ? (err as { error: { code?: number; message?: string } }).error
    : null;
  const code = raw?.code;
  const msg = raw?.message ?? (err instanceof Error ? err.message : String(err));
  if (code === 429 || /quota|RESOURCE_EXHAUSTED|rate.limit/i.test(msg)) {
    return 'Cuota agotada: el plan gratuito no incluye generación de imágenes (o has superado el límite). Puedes continuar sin imágenes o revisar tu plan en Google AI';
  }
  return msg.length > 120 ? msg.slice(0, 120) + '…' : msg;
}

interface SetupWizardProps {
  onComplete: (personality: Personality, traits: PhysicalTraits, world: WorldContext, scenes: Record<string, string>) => void;
  apiReady: boolean;
}

const PERSONALITIES: Personality[] = ['Misteriosa', 'Alegre', 'Fría', 'Dulce', 'Tsundere'];
const WORLDS: WorldContext[] = ['Universidad Moderna', 'Ciudad Cyberpunk', 'Fantasía Medieval', 'Mansión Gótica', 'Estación Espacial'];
const HAIR_COLORS = ['Plateado', 'Negro', 'Rubio', 'Rosado', 'Azul'];
const EYE_COLORS = ['Rojos', 'Azules', 'Verdes', 'Ámbar', 'Violeta'];

const SetupWizard: React.FC<SetupWizardProps> = ({ onComplete, apiReady }) => {
  const [step, setStep] = useState(1);
  const [personality, setPersonality] = useState<Personality | null>(null);
  const [traits, setTraits] = useState<PhysicalTraits>({
    hairColor: 'Plateado',
    eyeColor: 'Violeta',
    height: 'Media',
    proportions: 'Esbelta'
  });
  const [world, setWorld] = useState<WorldContext>('Universidad Moderna');
  const [generating, setGenerating] = useState(false);
  const [generatedScenes, setGeneratedScenes] = useState<Record<string, string>>({});
  const [currentTask, setCurrentTask] = useState("");
  const [synthesisError, setSynthesisError] = useState<string | null>(null);

  const startSynthesis = async () => {
    if (!personality) return;
    setGenerating(true);
    setSynthesisError(null);
    const emotions = Object.values(Emotion);
    const locations: Location[] = ['universidad', 'parque', 'cafeteria', 'calle', 'habitacion', 'biblioteca'];

    for (let i = 0; i < emotions.length; i++) {
      const emotion = emotions[i];
      const loc = locations[i] || 'calle';
      setCurrentTask(`Generando: ${emotion.toUpperCase()}`);
      try {
        const b64 = await generateFullSceneImage(emotion, loc, personality, traits, world);
        if (b64) {
          setGeneratedScenes(prev => ({ ...prev, [emotion.toLowerCase()]: b64 }));
        } else {
          setSynthesisError(prev => (prev ? `${prev} Sin imagen: ${emotion}.` : `Sin imagen: ${emotion}.`));
        }
      } catch (err) {
        const msg = format_image_error(err);
        setSynthesisError(prev => (prev ? prev : msg));
        console.error("Error generando imagen:", err);
      }
    }
    setGenerating(false);
    setStep(5);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col items-center justify-center p-4 text-white font-ui overflow-y-auto">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#fff_1px,transparent_1px)] bg-[size:20px_20px]"></div>

      <div className="w-full max-w-5xl animate-fade-in relative z-10 py-10">
        {/* Progress Header */}
        <div className="flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div className="flex flex-col">
            <span className="text-teal-400 text-[10px] tracking-[0.4em] uppercase opacity-60">Fase de Creación</span>
            <h1 className="text-3xl font-bold tracking-tighter">
              {step === 1 && "1. ARQUETIPO PSICOLÓGICO"}
              {step === 2 && "2. CONFIGURACIÓN MORFOLÓGICA"}
              {step === 3 && "3. MATRIZ DE ENTORNO"}
              {step === 4 && "4. SÍNTESIS DE RECURSOS"}
              {step === 5 && "5. PROTOCOLO COMPLETADO"}
            </h1>
          </div>
          <div className="text-right">
             <span className="text-xs font-bold text-pink-500">PASO {step}/5</span>
          </div>
        </div>

        {/* Step 1: Personality */}
        {step === 1 && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {PERSONALITIES.map(p => (
              <button key={p} onClick={() => setPersonality(p)}
                className={`p-6 rounded-2xl border transition-all ${personality === p ? 'bg-pink-600/20 border-pink-500 shadow-[0_0_20px_rgba(236,72,153,0.3)]' : 'bg-white/5 border-white/10 hover:border-teal-500'}`}>
                <div className="text-2xl mb-2">🎭</div>
                <div className="text-[10px] uppercase tracking-widest">{p}</div>
              </button>
            ))}
            <div className="col-span-full mt-12 flex justify-center">
              <button disabled={!personality} onClick={() => setStep(2)} className="px-12 py-4 bg-teal-600 rounded-full text-xs font-bold tracking-widest uppercase disabled:opacity-20 transition-all">Siguiente: Morfología</button>
            </div>
          </div>
        )}

        {/* Step 2: Physical Traits */}
        {step === 2 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <label className="text-[10px] text-teal-400 uppercase tracking-widest mb-3 block">Color de Cabello</label>
                <div className="flex flex-wrap gap-2">
                  {HAIR_COLORS.map(c => (
                    <button key={c} onClick={() => setTraits({...traits, hairColor: c})} className={`px-4 py-2 rounded-lg border text-[10px] uppercase transition-all ${traits.hairColor === c ? 'bg-teal-500 border-teal-400' : 'bg-white/5 border-white/10'}`}>{c}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] text-teal-400 uppercase tracking-widest mb-3 block">Color de Ojos</label>
                <div className="flex flex-wrap gap-2">
                  {EYE_COLORS.map(c => (
                    <button key={c} onClick={() => setTraits({...traits, eyeColor: c})} className={`px-4 py-2 rounded-lg border text-[10px] uppercase transition-all ${traits.eyeColor === c ? 'bg-teal-500 border-teal-400' : 'bg-white/5 border-white/10'}`}>{c}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="space-y-6">
              <div>
                <label className="text-[10px] text-teal-400 uppercase tracking-widest mb-3 block">Altura del Sujeto</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Pequeña', 'Media', 'Alta'] as const).map(h => (
                    <button key={h} onClick={() => setTraits({...traits, height: h})} className={`px-4 py-2 rounded-lg border text-[10px] uppercase transition-all ${traits.height === h ? 'bg-teal-500 border-teal-400' : 'bg-white/5 border-white/10'}`}>{h}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-[10px] text-teal-400 uppercase tracking-widest mb-3 block">Complexión Física</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Esbelta', 'Atlética', 'Curvilínea'] as const).map(p => (
                    <button key={p} onClick={() => setTraits({...traits, proportions: p})} className={`px-4 py-2 rounded-lg border text-[10px] uppercase transition-all ${traits.proportions === p ? 'bg-teal-500 border-teal-400' : 'bg-white/5 border-white/10'}`}>{p}</button>
                  ))}
                </div>
              </div>
            </div>
            <div className="col-span-full mt-8 flex justify-center gap-4">
              <button onClick={() => setStep(1)} className="px-8 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] uppercase">Atrás</button>
              <button onClick={() => setStep(3)} className="px-12 py-3 bg-teal-600 rounded-full text-[10px] font-bold uppercase">Siguiente: Entorno</button>
            </div>
          </div>
        )}

        {/* Step 3: World Context */}
        {step === 3 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {WORLDS.map(w => (
              <button key={w} onClick={() => setWorld(w)}
                className={`p-8 rounded-3xl border flex flex-col items-center text-center transition-all ${world === w ? 'bg-teal-500/20 border-teal-400 shadow-[0_0_30px_rgba(20,184,166,0.2)]' : 'bg-white/5 border-white/10 hover:border-pink-500'}`}>
                <div className="text-3xl mb-4">🌍</div>
                <div className="font-bold text-xs uppercase tracking-widest mb-2">{w}</div>
                <div className="text-[9px] opacity-40 leading-relaxed uppercase">Simulación de escenario {w.split(' ')[0]}</div>
              </button>
            ))}
            <div className="col-span-full mt-12 flex justify-center gap-4">
              <button onClick={() => setStep(2)} className="px-8 py-3 bg-white/5 border border-white/10 rounded-full text-[10px] uppercase">Atrás</button>
              <button onClick={() => setStep(4)} className="px-12 py-3 bg-pink-600 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-xl shadow-pink-600/20">Confirmar Diseño</button>
            </div>
          </div>
        )}

        {/* Step 4: Generation */}
        {step === 4 && (
          <div className="flex flex-col items-center py-6">
            <div className="relative w-56 h-56 mb-12">
               <div className="absolute inset-0 border-8 border-white/5 rounded-full" />
               <div className={`absolute inset-0 border-8 border-pink-500 rounded-full border-t-transparent ${generating ? 'animate-spin' : ''}`} />
               <div className="absolute inset-4 bg-slate-900 rounded-full flex flex-col items-center justify-center border border-white/10">
                  <span className="text-teal-400 text-[10px] font-bold uppercase tracking-tighter text-center px-6">
                    {generating ? currentTask : "DISEÑO LISTO"}
                  </span>
               </div>
            </div>
            
            <div className="grid grid-cols-3 md:grid-cols-6 gap-3 w-full max-w-3xl mb-12">
               {Object.values(Emotion).map(e => (
                 <div key={e} className={`aspect-square rounded-xl border-2 transition-all overflow-hidden ${generatedScenes[e.toLowerCase()] ? 'border-teal-500 shadow-lg shadow-teal-500/20' : 'border-white/5 bg-white/5'}`}>
                   {generatedScenes[e.toLowerCase()] ? (
                     <img src={generatedScenes[e.toLowerCase()]} className="w-full h-full object-cover animate-fade-in" />
                   ) : <div className="w-full h-full flex items-center justify-center text-[10px] opacity-20">{e[0]}</div>}
                 </div>
               ))}
            </div>

            {synthesisError && (
              <p className="text-amber-400 text-xs max-w-xl text-center mb-4" role="alert">{synthesisError}</p>
            )}
            {!generating && Object.keys(generatedScenes).length === 0 && (
              <button onClick={startSynthesis} className="px-16 py-5 bg-pink-600 hover:bg-pink-500 rounded-full font-bold uppercase tracking-[0.3em] transition-all shadow-2xl shadow-pink-600/40">Sintetizar Todo</button>
            )}
          </div>
        )}

        {/* Step 5: Ready */}
        {step === 5 && (
          <div className="text-center py-10">
            {synthesisError && (
              <p className="text-amber-400 text-sm max-w-xl mx-auto mb-6" role="alert">{synthesisError}</p>
            )}
            <div className="w-32 h-32 bg-teal-500/10 border-2 border-teal-500 rounded-full flex items-center justify-center mx-auto mb-10 shadow-[0_0_50px_rgba(20,184,166,0.2)]">
               <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-teal-400">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
               </svg>
            </div>
            <div className="space-y-4 mb-12">
               <h2 className="text-2xl font-bold uppercase tracking-widest text-pink-500">Luna está lista</h2>
               <div className="text-xs space-x-6 opacity-60 uppercase tracking-widest flex justify-center">
                  <span>Persona: {personality}</span>
                  <span>Físico: {traits.hairColor}/{traits.eyeColor}</span>
                  <span>Mundo: {world}</span>
               </div>
            </div>
            <button onClick={() => onComplete(personality!, traits, world, generatedScenes)}
              className="px-20 py-6 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full font-black uppercase tracking-[0.5em] transition-all hover:scale-105 active:scale-95 shadow-[0_0_50px_rgba(236,72,153,0.4)]">
              Iniciar Historia
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SetupWizard;
