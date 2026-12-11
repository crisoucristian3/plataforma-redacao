// src/app/cidade-do-ingles/components/ProgressModal.js
'use client';

import { X, Trophy, Coins, Award } from 'lucide-react';
import { ACHIEVEMENTS_DATA, getLevelInfo } from '../data/missionsData';

export default function ProgressModal({
  playerName,
  xp,
  coins,
  completedIds,
  totalMissions,
  onClose,
}) {
  const lvl = getLevelInfo(xp);
  const progressPct = Math.min(
    100,
    Math.round(((xp - lvl.minXp) / Math.max(1, lvl.nextXp - lvl.minXp)) * 100)
  );

  const unlockedAchievements = ACHIEVEMENTS_DATA.filter((a) =>
    a.check({ completedIds, completedCount: completedIds.length, xp, totalMissions })
  );

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="hud-card w-full max-w-lg max-h-[90dvh] flex flex-col rounded-3xl text-slate-800 overflow-hidden"
      >
        {/* Cabeçalho fixo (botão X sempre visível) */}
        <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-slate-200/80 shrink-0">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-500" />
            <h2 className="text-lg sm:text-xl font-black text-slate-900">Meu Progresso</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Conteúdo com rolagem interna */}
        <div className="p-5 sm:p-6 overflow-y-auto">
          {/* Cartão de nível */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
            <div className="rounded-2xl bg-sky-50 border-2 border-sky-100 p-4 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-blue-500 border-4 border-white shadow flex items-center justify-center text-2xl font-black text-white mb-2">
                {playerName[0]}
              </div>
              <div className="font-black text-lg text-slate-900">{playerName}</div>
              <div className="text-xs font-extrabold text-emerald-600">
                Nível {lvl.level} • {lvl.name}
              </div>
              <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden mt-3">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <div className="text-[11px] font-bold text-slate-500 mt-1">
                {xp} / {lvl.nextXp} XP
              </div>
            </div>

            <div className="flex flex-col justify-center gap-3">
              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50 border-2 border-amber-100">
                <Coins className="w-7 h-7 text-amber-500" />
                <div>
                  <div className="text-xs font-bold text-slate-500">Moedas</div>
                  <div className="text-xl font-black text-slate-900">{coins}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-indigo-50 border-2 border-indigo-100">
                <Award className="w-7 h-7 text-indigo-500" />
                <div>
                  <div className="text-xs font-bold text-slate-500">Missões Concluídas</div>
                  <div className="text-xl font-black text-slate-900">
                    {completedIds.length} / {totalMissions}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Conquistas */}
          <h3 className="text-sm font-black text-slate-700 mb-2.5">
            Conquistas ({unlockedAchievements.length}/{ACHIEVEMENTS_DATA.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ACHIEVEMENTS_DATA.map((ach) => {
              const unlocked = unlockedAchievements.some((u) => u.id === ach.id);
              return (
                <div
                  key={ach.id}
                  className={`p-3 rounded-2xl border-2 flex items-center gap-2.5 ${
                    unlocked
                      ? 'bg-yellow-50 border-yellow-300'
                      : 'bg-slate-100 border-slate-200 opacity-55'
                  }`}
                >
                  <span className="text-2xl">{ach.emoji}</span>
                  <div className="leading-tight">
                    <div className="font-extrabold text-xs text-slate-900">{ach.title}</div>
                    <div className="text-[11px] font-medium text-slate-600">{ach.description}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}