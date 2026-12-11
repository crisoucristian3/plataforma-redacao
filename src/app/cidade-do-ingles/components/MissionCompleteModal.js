// src/app/cidade-do-ingles/components/MissionCompleteModal.js
'use client';

import { Star, Coins } from 'lucide-react';

export default function MissionCompleteModal({ mission, onClose }) {
  if (!mission) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="hud-card w-full max-w-sm rounded-3xl p-6 text-center text-slate-800">
        <div className="inline-block px-5 py-1.5 rounded-full bg-violet-600 text-white font-black text-lg shadow mb-4">
          Mission Complete!
        </div>

        <div className="flex justify-center mb-3">
          <div className="w-24 h-24 rounded-full bg-amber-100 border-4 border-amber-300 flex items-center justify-center shadow-inner">
            <Star className="w-14 h-14 text-amber-400 fill-amber-400" />
          </div>
        </div>

        <h3 className="text-xl font-black text-slate-900 mb-1">{mission.title}</h3>
        <p className="text-xs font-semibold text-slate-500 mb-5">
          Parabéns! Você concluiu este desafio de inglês!
        </p>

        <div className="flex items-center justify-center gap-4 mb-6">
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-yellow-100 text-yellow-800 font-black">
            <Star className="w-5 h-5 fill-yellow-400 text-yellow-500" />
            +{mission.xpReward} XP
          </div>
          <div className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-amber-100 text-amber-800 font-black">
            <Coins className="w-5 h-5 text-amber-500" />
            +{mission.coinReward}
          </div>
        </div>

        <button
          onClick={onClose}
          className="btn-game w-full py-3.5 rounded-2xl bg-emerald-500 text-white font-black text-lg border-2 border-white cursor-pointer"
        >
          Continue
        </button>
      </div>
    </div>
  );
}