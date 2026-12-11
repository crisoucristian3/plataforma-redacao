// src/app/cidade-do-ingles/components/InventoryModal.js
'use client';

import { X, Backpack } from 'lucide-react';

export default function InventoryModal({ items, onClose }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-xs">
      <div className="hud-card w-full max-w-md rounded-3xl p-5 sm:p-6 text-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Backpack className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-black text-slate-900">Minha Mochila</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-2xl bg-slate-100 p-6 text-center text-sm font-semibold text-slate-500">
            Sua mochila ainda está vazia! Explore o Supermarket, a School e o Park para coletar objetos brilhantes.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-indigo-50 border-2 border-indigo-100"
              >
                <span className="text-2xl">{item.emoji}</span>
                <div className="flex flex-col leading-tight">
                  <span className="font-extrabold text-sm text-slate-900">{item.nameEn}</span>
                  <span className="text-xs font-semibold text-slate-500">{item.namePt}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}