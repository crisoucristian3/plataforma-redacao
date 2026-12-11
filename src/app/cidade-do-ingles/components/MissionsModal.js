// src/app/cidade-do-ingles/components/MissionsModal.js
'use client';

import { useState } from 'react';
import { X, Map, CheckCircle2, Star, Coins, Target } from 'lucide-react';

export default function MissionsModal({
  missions,
  completedIds,
  activeMissionId,
  onSelectMission,
  onClose,
}) {
  const [filter, setFilter] = useState('ALL');

  const filtered = filter === 'ALL'
    ? missions
    : missions.filter((m) => m.level === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs">
      <div className="hud-card w-full max-w-xl rounded-3xl p-5 sm:p-6 text-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-black text-slate-900">Missões da Cidade</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filtros de nível */}
        <div className="flex gap-2 flex-wrap mb-4">
          {['ALL', 'BEGINNER', 'EXPLORER', 'MASTER'].map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold cursor-pointer ${
                filter === lvl
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {lvl === 'ALL' ? 'Todas' : lvl}
            </button>
          ))}
        </div>

        {/* Lista */}
        <div className="flex flex-col gap-3 max-h-80 overflow-y-auto pr-1">
          {filtered.map((m) => {
            const done = completedIds.includes(m.id);
            const isActive = activeMissionId === m.id;

            return (
              <div
                key={m.id}
                className={`rounded-2xl p-4 border-2 transition ${
                  done
                    ? 'bg-emerald-50 border-emerald-200'
                    : isActive
                    ? 'bg-sky-50 border-sky-400'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-slate-800 text-white">
                        {m.level}
                      </span>
                      <span className="text-xs font-bold text-blue-700">{m.zoneLabel}</span>
                    </div>
                    <h3 className="font-black text-base text-slate-900">{m.title}</h3>
                    <p className="text-xs font-medium text-slate-600 mt-0.5">{m.description}</p>
                  </div>

                  {done ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 text-white text-xs font-extrabold shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Concluída
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        onSelectMission(m.id);
                        onClose();
                      }}
                      className="btn-game inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-400 text-amber-950 text-xs font-extrabold shrink-0 cursor-pointer"
                    >
                      <Target className="w-3.5 h-3.5" />
                      {isActive ? 'Ativa' : 'Rastrear'}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 mt-2.5 text-xs font-bold text-slate-600">
                  <span className="flex items-center gap-1 text-yellow-600">
                    <Star className="w-3.5 h-3.5 fill-yellow-400" />
                    +{m.xpReward} XP
                  </span>
                  <span className="flex items-center gap-1 text-amber-600">
                    <Coins className="w-3.5 h-3.5" />
                    +{m.coinReward} moedas
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}