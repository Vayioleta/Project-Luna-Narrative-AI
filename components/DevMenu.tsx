
import React, { useState } from 'react';
import { Emotion, Location, Personality, PhysicalTraits, WorldContext } from '../types';
import { generateFullSceneImage } from '../services/geminiService';

interface DevMenuProps {
  onBack: () => void;
  // Added personality, traits, and worldContext to props to ensure images can be generated with correct style
  personality: Personality;
  traits: PhysicalTraits;
  worldContext: WorldContext;
  assets: {
    scenes: Record<string, string>;
  };
  onAssetsChange: (assets: { scenes: Record<string, string> }) => void;
}

const DevMenu: React.FC<DevMenuProps> = ({ 
  onBack, 
  personality, 
  traits, 
  worldContext, 
  assets, 
  onAssetsChange 
}) => {
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [currentGenerating, setCurrentGenerating] = useState<string | null>(null);

  const generateAllScenes = async () => {
    setIsGeneratingAll(true);
    const emotions = Object.values(Emotion);
    const locations: Location[] = ['universidad', 'parque', 'cafeteria', 'calle', 'habitacion', 'biblioteca'];
    
    const newScenes = { ...assets.scenes };

    for (let i = 0; i < emotions.length; i++) {
      const emotion = emotions[i];
      const location = locations[i] || 'calle';
      setCurrentGenerating(`${emotion} en ${location}`);
      
      try {
        // FIX: Pass all 5 required arguments (emotion, location, personality, traits, worldContext)
        const b64 = await generateFullSceneImage(emotion, location, personality, traits, worldContext);
        newScenes[emotion.toLowerCase()] = b64;
        onAssetsChange({ scenes: { ...newScenes } });
      } catch (err) {
        console.error(`Error generando ${emotion}`, err);
      }
    }
    
    setIsGeneratingAll(false);
    setCurrentGenerating(null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        const name = file.name.toLowerCase().split('.')[0];
        onAssetsChange({ scenes: { ...assets.scenes, [name]: dataUrl } });
      };
      reader.readAsDataURL(file);
    });
  };

  const downloadImage = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    const entries = Object.entries(assets.scenes);
    if (entries.length === 0) return;
    
    alert("Se iniciará la descarga de " + entries.length + " archivos. Es posible que tu navegador pida permiso para descargas múltiples.");
    
    entries.forEach(([name, url], index) => {
      // Pequeño delay para no saturar al navegador con prompts de descarga
      setTimeout(() => {
        downloadImage(url, name);
      }, index * 250);
    });
  };

  const clearAll = () => {
    if (confirm("¿Estás seguro de que quieres borrar las imágenes de la memoria actual? No borrará tus archivos locales descargados.")) {
      onAssetsChange({ scenes: {} });
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-950 flex flex-col items-center p-8 overflow-y-auto text-white">
      <div className="w-full max-w-5xl">
        <div className="flex justify-between items-center mb-10 border-b border-white/10 pb-6">
          <div>
            <h2 className="text-3xl font-ui text-teal-400 uppercase tracking-tighter">Estudio Creativo de Luna</h2>
            <p className="text-white/40 text-[10px] mt-1 font-ui uppercase tracking-widest">Genera y Exporta tu Pack de Novela Visual</p>
          </div>
          <button onClick={onBack} className="px-8 py-2.5 bg-pink-600 hover:bg-pink-500 text-white rounded-full font-ui text-xs uppercase transition-all shadow-lg shadow-pink-600/20">Cerrar</button>
        </div>

        {/* PANEL CENTRAL DE CONTROL */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-12">
          
          {/* GENERADOR MÁGICO */}
          <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 border border-teal-500/30 p-8 rounded-3xl shadow-2xl flex flex-col justify-center items-center text-center">
            <h3 className="text-xl text-white font-bold mb-2 font-ui">Generador Universal</h3>
            <p className="text-white/50 text-xs mb-6 max-w-md">Crea automáticamente las 6 escenas base (Neutral, Feliz, Sonrojada, Triste, Enojada, Sorprendida) con fondos detallados.</p>
            
            <button 
              disabled={isGeneratingAll}
              onClick={generateAllScenes}
              className={`group relative overflow-hidden px-10 py-4 rounded-2xl font-ui text-[11px] uppercase tracking-[0.2em] transition-all shadow-xl ${isGeneratingAll ? 'bg-slate-700 cursor-not-allowed' : 'bg-teal-600 hover:bg-teal-500 hover:scale-105 active:scale-95 shadow-teal-500/20'}`}
            >
              {isGeneratingAll ? (
                <span className="flex items-center gap-3">
                   <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                   DIBUJANDO: {currentGenerating}
                </span>
              ) : "✨ GENERAR TODO EL PACK"}
            </button>
          </div>

          {/* ACCIONES DE ARCHIVO */}
          <div className="bg-slate-900 border border-white/10 p-8 rounded-3xl flex flex-col gap-4">
             <h3 className="text-sm font-ui text-pink-500 uppercase tracking-widest font-bold mb-2">Mi Colección</h3>
             
             <label className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-ui text-[9px] py-3 rounded-xl cursor-pointer transition-all text-center uppercase tracking-widest">
                Importar Archivos .PNG
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleFileUpload} />
             </label>

             <button 
                onClick={downloadAll}
                disabled={Object.keys(assets.scenes).length === 0}
                className="w-full bg-pink-600/10 hover:bg-pink-600 border border-pink-500/30 text-pink-500 hover:text-white font-ui text-[9px] py-3 rounded-xl transition-all uppercase tracking-widest disabled:opacity-30 disabled:cursor-not-allowed"
             >
                Descargar Todo (.PNG)
             </button>

             <button 
                onClick={clearAll}
                className="w-full border border-white/5 text-white/20 hover:text-red-400 hover:bg-red-400/10 font-ui text-[9px] py-3 rounded-xl transition-all uppercase tracking-widest"
             >
                Limpiar Memoria
             </button>
          </div>
        </div>

        {/* GALERÍA DE ESCENAS */}
        <div className="mb-6 flex justify-between items-end">
           <h3 className="text-teal-400 font-bold text-xs uppercase font-ui tracking-widest">Vista Previa del Pack</h3>
           <span className="text-[10px] text-white/30 font-ui uppercase">{Object.keys(assets.scenes).length} escenas cargadas</span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-16">
          {Object.values(Emotion).map(emotion => {
            const key = emotion.toLowerCase();
            const dataUrl = assets.scenes[key];
            return (
              <div key={emotion} className={`group bg-slate-900/40 border ${dataUrl ? 'border-teal-500/40' : 'border-white/5'} rounded-2xl p-4 flex flex-col gap-3 transition-all hover:bg-slate-900/60`}>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-ui text-pink-500 uppercase font-bold tracking-widest">{emotion}</span>
                  {dataUrl && (
                    <button 
                      onClick={() => downloadImage(dataUrl, key)}
                      className="text-teal-400 hover:text-white transition-colors"
                      title="Descargar esta imagen"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>
                      </svg>
                    </button>
                  )}
                </div>
                
                <div className="aspect-video bg-black/40 rounded-xl overflow-hidden border border-white/5 shadow-inner relative">
                  {dataUrl ? (
                    <img src={dataUrl} alt="" className="w-full h-full object-cover animate-fade-in" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center opacity-10">
                       <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>
                       </svg>
                       <span className="font-ui text-[8px] mt-2">VACÍO</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="text-center p-8 border-t border-white/5 opacity-40">
           <p className="text-[9px] font-ui uppercase tracking-[0.3em]">El Eco de Luna - Pack de Recursos Reutilizables</p>
        </div>
      </div>
    </div>
  );
};

export default DevMenu;
