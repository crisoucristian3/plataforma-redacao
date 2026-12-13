import TabuadaRapidaGame from './TabuadaRapidaGame';

export const metadata = {
  title: 'Tabuada Rápida | Ponto e Vírgula',
  description: 'Treine adição, subtração, multiplicação e divisão subindo de nível.',
};

export default function TabuadaRapidaPage() {
  return (
    <main className="min-h-[100dvh]">
      <TabuadaRapidaGame />
    </main>
  );
}