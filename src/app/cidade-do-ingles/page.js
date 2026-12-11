// src/app/cidade-do-ingles/page.js
'use client';

import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import {
  Play,
  Map,
  Trophy,
  Settings,
  Star,
  Coins,
  Compass,
  ZoomIn,
  ZoomOut,
  Home,
  Backpack,
  ScrollText,
  MessageCircle,
  Hand,
} from 'lucide-react';
import { MISSIONS_DATA, getLevelInfo } from './data/missionsData';
import DialogueModal from './components/DialogueModal';
import InventoryModal from './components/InventoryModal';
import MissionChallengeModal from './components/MissionChallengeModal';
import MissionCompleteModal from './components/MissionCompleteModal';
import MissionsModal from './components/MissionsModal';
import ProgressModal from './components/ProgressModal';
import './cidade.css';
import ControlesTouch from './components/ControlesTouch';

export default function CidadeDoInglesPage() {
  const canvasRef = useRef(null);
  const gameApiRef = useRef(null);

  const [tela, setTela] = useState('menu');
  const [playerInfo, setPlayerInfo] = useState({
    x: 0,
    z: 7.5,
    zone: { id: 'plaza', name: 'Central Plaza', labelPt: 'Praça Central', color: '#38bdf8' },
    nearbyTarget: null,
  });
const bgMusicRef = useRef(null);
  const [musicaAtiva, setMusicaAtiva] = useState(true);

  useEffect(() => {
    const audio = new Audio('/audio/musica-cidade.mp3');
    audio.loop = true;
    audio.volume = 0.15;
    bgMusicRef.current = audio;

    return () => {
      audio.pause();
      audio.currentTime = 0;
    };
  }, []);

  useEffect(() => {
    const audio = bgMusicRef.current;
    if (!audio) return;

    if (tela === 'jogando' && musicaAtiva) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [tela, musicaAtiva]);
  // Estado de progresso (Etapa 4 conectará ao Supabase)
  const [playerName] = useState('Explorador');
  const [xp, setXp] = useState(0);
  const [coins, setCoins] = useState(0);
  const [completedMissions, setCompletedMissions] = useState([]);
  const [activeMissionId, setActiveMissionId] = useState(MISSIONS_DATA[0].id);

  // Modais
  const [activeNpc, setActiveNpc] = useState(null);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [missionsOpen, setMissionsOpen] = useState(false);
  const [progressOpen, setProgressOpen] = useState(false);
  const [activeChallenge, setActiveChallenge] = useState(null);
  const [completedModalMission, setCompletedModalMission] = useState(null);

  const [inventory, setInventory] = useState([]);
  const [toast, setToast] = useState(null);

  const levelInfo = useMemo(() => getLevelInfo(xp), [xp]);
  const activeMission = useMemo(
    () => MISSIONS_DATA.find((m) => m.id === activeMissionId) || MISSIONS_DATA[0],
    [activeMissionId]
  );

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  }, []);

  const handleCompleteMission = useCallback(
    (mission) => {
      if (!completedMissions.includes(mission.id)) {
        setCompletedMissions((prev) => [...prev, mission.id]);
        setXp((prev) => prev + mission.xpReward);
        setCoins((prev) => prev + mission.coinReward);
      }
      setActiveChallenge(null);
      setActiveNpc(null);
      setCompletedModalMission(mission);

      // Seleciona automaticamente a próxima missão não concluída
      const next = MISSIONS_DATA.find(
        (m) => m.id !== mission.id && !completedMissions.includes(m.id)
      );
      if (next) setActiveMissionId(next.id);
    },
    [completedMissions]
  );

  const handleInteract = useCallback(() => {
    const target = playerInfo.nearbyTarget;
    if (!target) return;

    if (target.kind === 'npc') {
      setActiveNpc(target.data);
    } else if (target.kind === 'item') {
      const collected = gameApiRef.current?.collectItem(target.data.id);
      if (collected) {
        setInventory((prev) => [...prev, collected]);
        showToast(`${collected.emoji} Coletado: ${collected.nameEn} (${collected.namePt})!`);
      }
    }
  }, [playerInfo.nearbyTarget, showToast]);

  const anyModalOpen =
    Boolean(activeNpc) ||
    inventoryOpen ||
    missionsOpen ||
    progressOpen ||
    Boolean(activeChallenge) ||
    Boolean(completedModalMission);

  useEffect(() => {
    if (tela !== 'jogando') return;
    const onKeyDown = (e) => {
      if (e.code === 'KeyE' && !anyModalOpen) {
        handleInteract();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tela, anyModalOpen, handleInteract]);
// Ativa/desativa a câmera cinematográfica automaticamente ao falar com um NPC
  useEffect(() => {
    if (activeNpc) {
      gameApiRef.current?.focusDialogueCamera?.(activeNpc);
    } else {
      gameApiRef.current?.resetDialogueCamera?.();
    }
  }, [activeNpc]);
  useEffect(() => {
    if (tela !== 'jogando' || !canvasRef.current) return;

    let active = true;
    import('./engine/createScene').then(({ initCidadeGame }) => {
      if (!active || !canvasRef.current) return;
      gameApiRef.current = initCidadeGame(canvasRef.current, {
        onPlayerUpdate: (data) => setPlayerInfo(data),
      });
    });

    return () => {
      active = false;
      if (gameApiRef.current) {
        gameApiRef.current.dispose();
        gameApiRef.current = null;
      }
    };
  }, [tela]);

  const minimapX = Math.max(8, Math.min(92, ((playerInfo.x + 45) / 90) * 100));
  const minimapY = Math.max(8, Math.min(92, ((playerInfo.z + 45) / 90) * 100));

  // Missão vinculada ao NPC aberto no diálogo
  const npcMission = activeNpc
  ? MISSIONS_DATA.find(
      (m) => m.npcId === activeNpc.id && !completedMissions.includes(m.id)
    ) || MISSIONS_DATA.find((m) => m.npcId === activeNpc.id)
  : null;

  const npcCollectedCount =
    npcMission?.type === 'collect'
      ? inventory.filter((it) => it.type === npcMission.targetItemType).length
      : 0;

  return (
    <div className="cidade-wrapper font-sans">
      {/* TELA INICIAL */}
      {tela === 'menu' && (
  <div className="min-h-screen w-full bg-[#FDFBF7] text-[#1A1A1A] flex flex-col items-center justify-center p-4 sm:p-6 relative overflow-hidden">
    {/* Card principal no padrão Ponto e Vírgula */}
    <div className="w-full max-w-xl bg-white border-4 border-[#1A1A1A] rounded-[35px] shadow-[10px_10px_0px_0px_#1A1A1A] p-6 sm:p-10 text-center relative z-10">
      
      {/* Selo da plataforma */}
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFDE03] border-2 border-[#1A1A1A] shadow-[3px_3px_0px_0px_#1A1A1A] text-xs font-black uppercase tracking-wide mb-6 transform -rotate-1">
        <Compass className="w-4 h-4" strokeWidth={3} />
        Ponto e Vírgula • Kids<span className="text-[#FF0080]">;</span>
      </div>

      {/* Título e subtítulo */}
      <h1 className="text-4xl sm:text-5xl font-black uppercase italic tracking-tighter text-[#1A1A1A] leading-none mb-3 transform -rotate-1">
        Cidade do{' '}
        <span className="text-[#A78BFA] drop-shadow-[3px_3px_0px_#1A1A1A]">
          Inglês
        </span>
      </h1>
      <p className="text-sm sm:text-base font-bold text-[#555] italic max-w-md mx-auto mb-7">
        Explore a cidade, converse com os moradores e aprenda inglês brincando!
      </p>

      {/* Placar rápido */}
      <div className="grid grid-cols-2 gap-4 mb-7">
        <div className="rounded-2xl bg-[#F9F6F0] border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] p-3.5 text-left">
          <span className="text-[11px] font-black uppercase text-[#FF0080] block">
            Missões
          </span>
          <p className="text-2xl font-black text-[#1A1A1A]">
            {completedMissions.length}{' '}
            <span className="text-sm opacity-50">/ {MISSIONS_DATA.length}</span>
          </p>
        </div>

        <div className="rounded-2xl bg-[#70E0BB]/30 border-4 border-[#1A1A1A] shadow-[4px_4px_0px_0px_#1A1A1A] p-3.5 text-left">
          <span className="text-[11px] font-black uppercase text-[#1A1A1A] block">
            Aventura
          </span>
          <p className="text-xl font-black uppercase italic text-[#1A1A1A]">
            Exploração
          </p>
        </div>
      </div>

      {/* Botão principal JOGAR */}
      <button
        onClick={() => setTela('jogando')}
        className="w-full flex items-center justify-center gap-3 py-4 px-6 rounded-2xl bg-[#70E0BB] hover:bg-[#FFDE03] border-4 border-[#1A1A1A] text-[#1A1A1A] font-black uppercase italic text-xl shadow-[6px_6px_0px_0px_#1A1A1A] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer mb-4"
      >
        <Play className="w-6 h-6 fill-[#1A1A1A]" strokeWidth={3} />
        Jogar Agora
      </button>

      {/* Botões secundários */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        <button
          onClick={() => setMissionsOpen(true)}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#FFDE03] border-4 border-[#1A1A1A] text-[#1A1A1A] font-black uppercase text-xs sm:text-sm shadow-[4px_4px_0px_0px_#1A1A1A] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer"
        >
          <ScrollText className="w-4 h-4" strokeWidth={3} />
          Missões
        </button>

        <button
          onClick={() => setProgressOpen(true)}
          className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#A78BFA] border-4 border-[#1A1A1A] text-white font-black uppercase text-xs sm:text-sm shadow-[4px_4px_0px_0px_#1A1A1A] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer"
        >
          <Trophy className="w-4 h-4" strokeWidth={3} />
          Progresso
        </button>
      </div>

      {/* Voltar ao Painel */}
      <a
        href="/painel-fundamental"
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#FF0080] text-white border-2 sm:border-4 border-[#1A1A1A] font-black uppercase text-xs sm:text-sm shadow-[4px_4px_0px_0px_#1A1A1A] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
      >
        <Home className="w-4 h-4" strokeWidth={3} />
        Voltar ao Painel
      </a>
    </div>
  </div>
)}

      {/* CANVAS 3D + HUD */}
      {tela === 'jogando' && (
        <>
          <canvas ref={canvasRef} className="cidade-canvas" />

          {toast && (
            <div className="absolute top-14 lg:top-20 left-1/2 -translate-x-1/2 z-30 hud-pill rounded-full px-4 py-1.5 lg:px-5 lg:py-2.5 text-xs lg:text-sm font-extrabold text-yellow-200 whitespace-nowrap">
              {toast}
            </div>
          )}

          {/* BOTÃO DE SOM */}
          <button
            onClick={() => setMusicaAtiva((prev) => !prev)}
            className="fixed bottom-14 lg:bottom-20 right-3 lg:right-4 z-40 px-3 py-1.5 lg:px-4 lg:py-2 rounded-xl lg:rounded-2xl bg-[#FFDE03] hover:bg-white border-2 lg:border-4 border-[#1A1A1A] text-[#1A1A1A] font-black uppercase text-[11px] lg:text-xs shadow-[3px_3px_0px_0px_#1A1A1A] lg:shadow-[4px_4px_0px_0px_#1A1A1A] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all cursor-pointer"
          >
            {musicaAtiva ? '🔊 Som' : '🔇 Mudo'}
          </button>

          {/* HUD SUPERIOR ESQUERDA */}
          <div className="absolute top-2.5 left-2.5 lg:top-4 lg:left-4 z-20 flex flex-col gap-2 lg:gap-3 max-w-[200px] lg:max-w-xs">
            <button
              onClick={() => setProgressOpen(true)}
              className="hud-pill rounded-xl lg:rounded-2xl px-2.5 py-1.5 lg:px-4 lg:py-2 flex items-center gap-2 lg:gap-3 text-left cursor-pointer"
            >
              <div className="w-7 h-7 lg:w-9 lg:h-9 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center font-black text-xs lg:text-base text-white shrink-0">
                {playerName[0]}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-xs lg:text-sm leading-tight truncate">
                  {playerName} • <span className="text-emerald-300">{levelInfo.name}</span>
                </span>
                <div className="flex items-center gap-2 lg:gap-3 text-[11px] lg:text-xs font-bold mt-0.5">
                  <span className="flex items-center gap-1 text-yellow-300">
                    <Star className="w-3 h-3 lg:w-3.5 lg:h-3.5 fill-yellow-300" />
                    {xp} XP
                  </span>
                  <span className="flex items-center gap-1 text-amber-300">
                    <Coins className="w-3 h-3 lg:w-3.5 lg:h-3.5" />
                    {coins}
                  </span>
                </div>
              </div>
            </button>

            {/* Card de Missão Ativa visível apenas no PC para não poluir o celular */}
            <button
              onClick={() => setMissionsOpen(true)}
              className="hidden lg:block hud-pill rounded-2xl px-4 py-2.5 text-xs text-left cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-yellow-300 font-extrabold uppercase tracking-wide mb-1">
                <ScrollText className="w-4 h-4" />
                Missão Ativa ({activeMission.zoneLabel})
              </div>
              <p className="text-white/95 font-medium leading-snug">{activeMission.description}</p>
            </button>
          </div>

          {/* HUD SUPERIOR CENTRO (apenas PC) */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 hidden lg:flex items-center gap-2 hud-pill rounded-full px-5 py-2">
            <Compass className="w-4 h-4 text-sky-300" />
            <span className="font-extrabold text-sm">{playerInfo.zone.name}</span>
            <span className="text-xs text-white/75">({playerInfo.zone.labelPt})</span>
          </div>

          {/* HUD SUPERIOR DIREITA */}
          <div className="absolute top-2.5 right-2.5 lg:top-4 lg:right-4 z-20 flex flex-col items-end gap-1.5 lg:gap-3">
            <div
              className="minimap-container origin-top-right scale-75 lg:scale-100 -mb-6 lg:mb-0"
              title="Minimapa da Cidade"
            >
              <div className="minimap-road-h" />
              <div className="minimap-road-v" />
              <div className="minimap-plaza" />
              <div className="absolute w-3 h-3 rounded-sm bg-red-500 border border-white" style={{ left: '50%', top: '18%', transform: 'translate(-50%,-50%)' }} />
              <div className="absolute w-3 h-3 rounded-sm bg-orange-500 border border-white" style={{ left: '78%', top: '38%', transform: 'translate(-50%,-50%)' }} />
              <div className="absolute w-3 h-3 rounded-sm bg-yellow-400 border border-white" style={{ left: '22%', top: '36%', transform: 'translate(-50%,-50%)' }} />
              <div className="absolute w-3 h-3 rounded-sm bg-emerald-600 border border-white" style={{ left: '24%', top: '70%', transform: 'translate(-50%,-50%)' }} />
              <div className="absolute w-3 h-3 rounded-sm bg-violet-600 border border-white" style={{ left: '76%', top: '72%', transform: 'translate(-50%,-50%)' }} />
              <div className="minimap-player-dot" style={{ left: `${minimapX}%`, top: `${minimapY}%` }} />
            </div>

            <div className="flex gap-1.5 lg:gap-2">
              <button
                onClick={() => gameApiRef.current?.zoomIn()}
                className="btn-game p-1.5 lg:p-2.5 rounded-lg lg:rounded-xl bg-white text-slate-800 border-2 border-slate-200 cursor-pointer"
                title="Aproximar câmera"
              >
                <ZoomIn className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <button
                onClick={() => gameApiRef.current?.zoomOut()}
                className="btn-game p-1.5 lg:p-2.5 rounded-lg lg:rounded-xl bg-white text-slate-800 border-2 border-slate-200 cursor-pointer"
                title="Afastar câmera"
              >
                <ZoomOut className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
              <button
                onClick={() => setTela('menu')}
                className="btn-game p-1.5 lg:p-2.5 rounded-lg lg:rounded-xl bg-rose-500 text-white border-2 border-white cursor-pointer"
                title="Voltar ao Menu"
              >
                <Home className="w-4 h-4 lg:w-5 lg:h-5" />
              </button>
            </div>
          </div>

          {/* BOTÃO DE INTERAÇÃO (aparece automaticamente perto de NPC/item) */}
          {playerInfo.nearbyTarget && !anyModalOpen && (
            <div className="absolute bottom-3 lg:bottom-20 left-1/2 -translate-x-1/2 z-30">
              <button
                onClick={handleInteract}
                className="btn-game flex items-center gap-2 px-4 py-2 lg:px-5 lg:py-3 rounded-full bg-amber-400 text-amber-950 font-black text-xs lg:text-base border-2 border-white shadow-lg cursor-pointer whitespace-nowrap"
              >
                {playerInfo.nearbyTarget.kind === 'npc' ? (
                  <>
                    <MessageCircle className="w-4 h-4 lg:w-5 lg:h-5" />
                    Falar com {playerInfo.nearbyTarget.data.name}
                  </>
                ) : (
                  <>
                    <Hand className="w-4 h-4 lg:w-5 lg:h-5" />
                    Pegar {playerInfo.nearbyTarget.data.nameEn}
                  </>
                )}
              </button>
            </div>
          )}

          {/* HUD INFERIOR */}
          <div className="absolute bottom-4 left-4 z-20 hud-pill rounded-xl px-3.5 py-2 text-xs font-semibold hidden lg:block">
            <span className="text-yellow-300 font-bold">WASD / Setas</span> andar •{' '}
            <span className="text-amber-300 font-bold">E</span> interagir •{' '}
            <span className="text-sky-300 font-bold">Scroll</span> zoom
          </div>

          <ControlesTouch />

          <div className="absolute bottom-2.5 right-3 lg:bottom-4 lg:right-4 z-20 flex gap-1.5 lg:gap-2">
            <button
              onClick={() => setMissionsOpen(true)}
              className="btn-game flex items-center gap-1.5 px-3 py-1.5 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl bg-amber-400 text-amber-950 font-extrabold text-xs lg:text-sm border-2 border-white cursor-pointer"
            >
              Missões
            </button>
            <button
              onClick={() => setInventoryOpen(true)}
              className="btn-game flex items-center gap-1.5 px-3 py-1.5 lg:px-4 lg:py-2.5 rounded-xl lg:rounded-2xl bg-indigo-500 text-white font-bold text-xs lg:text-sm border-2 border-white cursor-pointer"
            >
              <Backpack className="w-3.5 h-3.5 lg:w-4 lg:h-4" />
              Mochila ({inventory.length})
            </button>
          </div>
        </>
      )}

      {/* MODAIS GLOBAIS */}
      {activeNpc && (
        <DialogueModal
          npc={activeNpc}
          mission={npcMission}
          isMissionCompleted={npcMission ? completedMissions.includes(npcMission.id) : false}
          collectedCount={npcCollectedCount}
          onStartMission={(m) => {
            setActiveNpc(null);
            setActiveChallenge(m);
          }}
          onTurnInCollectMission={handleCompleteMission}
          onClose={() => setActiveNpc(null)}
        />
      )}

      {activeChallenge && (
        <MissionChallengeModal
          mission={activeChallenge}
          onComplete={handleCompleteMission}
          onClose={() => setActiveChallenge(null)}
        />
      )}

      {completedModalMission && (
        <MissionCompleteModal
          mission={completedModalMission}
          onClose={() => setCompletedModalMission(null)}
        />
      )}

      {inventoryOpen && (
        <InventoryModal items={inventory} onClose={() => setInventoryOpen(false)} />
      )}

      {missionsOpen && (
        <MissionsModal
          missions={MISSIONS_DATA}
          completedIds={completedMissions}
          activeMissionId={activeMissionId}
          onSelectMission={setActiveMissionId}
          onClose={() => setMissionsOpen(false)}
        />
      )}

      {progressOpen && (
        <ProgressModal
          playerName={playerName}
          xp={xp}
          coins={coins}
          completedIds={completedMissions}
          totalMissions={MISSIONS_DATA.length}
          onClose={() => setProgressOpen(false)}
        />
      )}
    </div>
  );
}