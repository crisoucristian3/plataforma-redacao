// src/app/cidade-do-ingles/components/DialogueModal.js
'use client';

import { useState } from 'react';
import { X, Languages, CheckCircle2, HelpCircle, Sparkles } from 'lucide-react';

export default function DialogueModal({
  npc,
  mission,
  isMissionCompleted,
  collectedCount = 0,
  onStartMission,
  onTurnInCollectMission,
  onClose,
}) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  if (!npc) return null;

  const canTurnInCollect =
    mission &&
    !isMissionCompleted &&
    mission.type === 'collect' &&
    collectedCount >= mission.targetCount;

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center p-4 pb-6">
      <div className="hud-card w-full max-w-2xl rounded-3xl p-3.5 sm:p-4 text-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-blue-100 text-blue-700 mb-1">
              {npc.role}
            </span>
            <h2 className="text-xl font-black text-slate-900">{npc.name}</h2>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Balão de fala */}
        <div className="rounded-2xl bg-sky-50 border-2 border-sky-200 p-4 mb-4">
          <p className="text-lg font-extrabold text-slate-900 leading-snug">
            “{selectedOption ? selectedOption.reply : npc.greeting}”
          </p>

          {showTranslation && (
            <p className="text-sm font-semibold text-sky-700 mt-2 pt-2 border-t border-sky-200">
              🇧🇷 {selectedOption ? selectedOption.replyPt : npc.translation}
            </p>
          )}

          <button
            onClick={() => setShowTranslation((prev) => !prev)}
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-800 cursor-pointer"
          >
            <Languages className="w-4 h-4" />
            {showTranslation ? 'Esconder tradução' : 'Ver tradução em português'}
          </button>
        </div>

        {/* Card de Missão do NPC */}
        {mission && (
          <div className="mb-4 rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 flex items-center justify-between gap-3">
            <div>
              <div className="text-xs font-black text-amber-800 uppercase">
                Missão: {mission.title}
              </div>
              {mission.type === 'collect' && !isMissionCompleted && (
                <div className="text-xs font-bold text-amber-900 mt-0.5">
                  Progresso: {collectedCount} / {mission.targetCount} itens coletados
                </div>
              )}
              {isMissionCompleted && (
                <div className="text-xs font-bold text-emerald-700 mt-0.5">
                  ✅ Missão já concluída!
                </div>
              )}
            </div>

            {!isMissionCompleted && mission.type === 'quiz' && (
              <button
                onClick={() => onStartMission(mission)}
                className="btn-game inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 text-white font-extrabold text-xs shrink-0 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                Fazer Desafio
              </button>
            )}

            {canTurnInCollect && (
              <button
                onClick={() => onTurnInCollectMission(mission)}
                className="btn-game inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-white font-extrabold text-xs shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Entregar Itens!
              </button>
            )}
          </div>
        )}

        {/* Opções de diálogo */}
        {!selectedOption ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <span className="sm:col-span-3 text-xs font-bold uppercase tracking-wide text-slate-500">
  Escolha sua resposta em inglês:
</span>
            {npc.options.map((opt, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedOption(opt)}
                className="btn-game text-left px-4 py-3 rounded-2xl bg-white hover:bg-blue-50 border-2 border-blue-200 font-extrabold text-slate-800 cursor-pointer"
              >
                {opt.text}
              </button>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            <div
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-sm ${
                selectedOption.correct
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800'
              }`}
            >
              {selectedOption.correct ? (
                <>
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  Excelente resposta!
                </>
              ) : (
                <>
                  <HelpCircle className="w-5 h-5 shrink-0" />
                  Quase lá! Tente outra resposta!
                </>
              )}
            </div>

            <div className="flex gap-2 justify-end">
              {!selectedOption.correct && (
                <button
                  onClick={() => setSelectedOption(null)}
                  className="btn-game px-4 py-2.5 rounded-xl bg-amber-400 text-amber-950 font-extrabold text-sm cursor-pointer"
                >
                  Tentar novamente
                </button>
              )}
              <button
                onClick={onClose}
                className="btn-game px-5 py-2.5 rounded-xl bg-emerald-500 text-white font-extrabold text-sm cursor-pointer"
              >
                Continuar explorando
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}