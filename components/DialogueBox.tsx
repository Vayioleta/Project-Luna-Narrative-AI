
import React, { useState, useEffect, useRef } from 'react';
import { Choice } from '../types';
import { audioService } from '../services/audioService';

interface DialogueBoxProps {
  name: string;
  text: string;
  choices: Choice[];
  onChoice: (choice: Choice) => void;
  isLoading: boolean;
}

const DialogueBox: React.FC<DialogueBoxProps> = ({ 
  name, 
  text, 
  choices, 
  onChoice,
  isLoading
}) => {
  const [displayedText, setDisplayedText] = useState('');
  const [charIndex, setCharIndex] = useState(0);
  const textEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDisplayedText('');
    setCharIndex(0);
  }, [text]);

  useEffect(() => {
    if (charIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[charIndex]);
        setCharIndex(prev => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    }
  }, [charIndex, text]);

  useEffect(() => {
    textEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [displayedText]);

  const handleChoiceClick = (choice: Choice) => {
    // Reproducir sonido de clic antes de avanzar
    audioService.playClickSound();
    onChoice(choice);
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 p-4 md:p-6 flex flex-col items-center pointer-events-none">
      <div className="w-full max-w-4xl flex flex-col gap-3 pointer-events-auto">
        
        {/* Cuadro de Diálogo Compacto */}
        <div className="relative bg-slate-900/85 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-visible">
          
          {/* Etiqueta de Nombre: Pequeña y elegante */}
          <div className="absolute -top-3 left-6 bg-pink-600 px-4 py-0.5 rounded-full border border-pink-400 text-white font-bold text-[10px] md:text-xs tracking-widest uppercase shadow-md">
            {name}
          </div>

          <div className="p-4 md:p-6">
            {/* Área de Diálogo */}
            <div className="min-h-[50px] md:min-h-[70px] max-h-[15vh] overflow-y-auto scrollbar-hide">
              <p className="text-sm md:text-lg text-white/90 leading-relaxed vn-font-serif">
                {isLoading ? (
                  <span className="flex items-center gap-2 text-pink-400/80 animate-pulse italic text-xs">
                    Luna está pensando...
                  </span>
                ) : (
                  displayedText
                )}
                <div ref={textEndRef} />
              </p>
            </div>

            {/* Opciones del Jugador */}
            {!isLoading && charIndex >= text.length && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/5 animate-fade-in">
                {choices.map((choice) => (
                  <button
                    key={choice.id}
                    onClick={() => handleChoiceClick(choice)}
                    className="bg-white/5 hover:bg-pink-600 border border-white/10 hover:border-pink-400 p-2 rounded-lg text-white text-[11px] md:text-xs transition-all duration-200 text-center active:scale-95 leading-tight"
                  >
                    {choice.text}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DialogueBox;
