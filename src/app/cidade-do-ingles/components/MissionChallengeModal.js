// src/app/cidade-do-ingles/components/MissionChallengeModal.js
'use client';

import { useState } from 'react';
import { X, HelpCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export default function MissionChallengeModal({ mission, onComplete, onClose }) {
  const [step, setStep] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  if (!mission || !mission.questions?.length) return null;

  const q = mission.questions[step];
  const isLast = step === mission.questions.length - 1;

  const handleSelect = (idx) => {
    setSelectedIdx(idx);
    setIsCorrect(idx === q.correctIndex);
  };

  const handleNext = () => {
    if (isLast) {
      onComplete(mission);
    } else {
      setStep((prev) => prev + 1);
      setSelectedIdx(null);
      setIsCorrect(false);
      setShowHint(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
      <div className="hud-card w-full max-w-xl rounded-3xl p-6 text-slate-800">
        {/* Topo */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="inline-block px-3 py-0.5 rounded-full text-xs font-extrabold bg-indigo-100 text-indigo-700">
              {mission.title} • {step + 1}/{mission.questions.length}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Pergunta */}
        <h2 className="text-2xl font-black text-center text-blue-950 mb-5">
          {q.prompt}
        </h2>

        {/* Área visual + Opções */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center mb-4">
          <div className="flex flex-col items-center justify-center rounded-2xl bg-sky-50 border-2 border-sky-100 p-6 min-h-[150px]">
            {q.visualType === 'color' ? (
              <div
                className="w-24 h-24 rounded-full border-4 border-white shadow-lg"
                style={{ backgroundColor: q.visualValue }}
              />
            ) : (
              <span className="text-6xl">{q.visualValue}</span>
            )}
          </div>

          <div className="flex flex-col gap-2.5">
            {q.options.map((opt, idx) => {
              const chosen = selectedIdx === idx;
              let btnStyle = 'bg-white border-blue-200 text-slate-800 hover:bg-blue-50';
              if (chosen && isCorrect) {
                btnStyle = 'bg-emerald-500 border-emerald-600 text-white';
              } else if (chosen && !isCorrect) {
                btnStyle = 'bg-amber-100 border-amber-400 text-amber-950';
              }

              return (
                <button
                  key={idx}
                  onClick={() => !isCorrect && handleSelect(idx)}
                  className={`btn-game px-4 py-3 rounded-2xl border-2 font-extrabold text-base text-left flex items-center justify-between cursor-pointer ${btnStyle}`}
                >
                  <span>{opt}</span>
                  {chosen && isCorrect && <CheckCircle2 className="w-5 h-5" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Dica opcional */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-2 border-t border-slate-200">
          <button
            onClick={() => setShowHint((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            {showHint ? 'Esconder dica' : 'Preciso de uma dica'}
          </button>

          {selectedIdx !== null && !isCorrect && (
            <span className="text-xs font-extrabold text-amber-700">
              Quase lá! Tente outra opção!
            </span>
          )}

          {isCorrect && (
            <button
              onClick={handleNext}
              className="btn-game inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm cursor-pointer"
            >
              {isLast ? 'Concluir Missão' : 'Próxima'}
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {showHint && (
          <div className="mt-3 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2 text-xs font-bold text-amber-900">
            💡 Dica: {q.hintPt}
          </div>
        )}

        {isCorrect && q.explanationPt && (
          <div className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2 text-xs font-bold text-emerald-800">
            ✅ {q.explanationPt}
          </div>
        )}
      </div>
    </div>
  );
}