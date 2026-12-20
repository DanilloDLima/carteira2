import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const INITIAL_ACOES = [
  { ticker: 'BBAS3', setor: 'Bancos', qtd: 0, precoMedio: 0, precoAtual: 0, dy: 0 },
  { ticker: 'BBSE3', setor: 'Seguros', qtd: 0, precoMedio: 0, precoAtual: 0, dy: 0 },
  { ticker: 'ITSA4', setor: 'Bancos', qtd: 0, precoMedio: 0, precoAtual: 0, dy: 0 },
  { ticker: 'TAEE11', setor: 'Energia', qtd: 0, precoMedio: 0, precoAtual: 0, dy: 0 },
  { ticker: 'SAPR4', setor: 'Saneamento', qtd: 0, precoMedio: 0, precoAtual: 0, dy: 0 },
];

const INITIAL_FIIS = [
  { ticker: 'KNCR11', segmento: 'Papel', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'MXRF11', segmento: 'Papel', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'GGRC11', segmento: 'Logística', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'HGLG11', segmento: 'Logística', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'XPML11', segmento: 'Shopping', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'GARE11', segmento: 'Híbrido', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'KNRI11', segmento: 'Híbrido', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'XPLG11', segmento: 'Logística', qtd: 0, precoMedio: 0, precoAtual: 0 },
  { ticker: 'HGBS11', segmento: 'Shopping', qtd: 0, precoMedio: 0, precoAtual: 0 },
];

const INITIAL_ETFS = [
  { ticker: 'VOO', qtd: 0, precoMedioUSD: 0, precoAtualUSD: 0 },
  { ticker: 'SCHD', qtd: 0, precoMedioUSD: 0, precoAtualUSD: 0 },
];

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

export default function CarteiraDanillo() {
  const [aba, setAba] = useState('dashboard');
  const [dolar, setDolar] = useState(5.80);
  const [aporteMensal, setAporteMensal] = useState(1000);
  const [tesouroReserva, setTesouroReserva] = useState(601.83);

  const [acoes] = useState(INITIAL_ACOES);
  const [fiis] = useState(INITIAL_FIIS);
  const [etfs] = useState(INITIAL_ETFS);

  const totais = useMemo(() => {
    const totalAcoes = acoes.reduce((acc, a) => acc + a.qtd * a.precoAtual, 0);
    const totalFiis = fiis.reduce((acc, f) => acc + f.qtd * f.precoAtual, 0);
    const totalEtfsUSD = etfs.reduce((acc, e) => acc + e.qtd * e.precoAtualUSD, 0);
    const totalEtfsBRL = totalEtfsUSD * dolar;
    const geral = totalAcoes + totalFiis + totalEtfsBRL + tesouroReserva;

    return { totalAcoes, totalFiis, totalEtfsUSD, totalEtfsBRL, geral };
  }, [acoes, fiis, etfs, dolar, tesouroReserva]);

  const dadosGrafico = useMemo(() => {
    return [
      { name: 'Ações BR', value: totais.totalAcoes },
      { name: 'FIIs', value: totais.totalFiis },
      { name: 'ETFs (USD -> BRL)', value: totais.totalEtfsBRL },
      { name: 'Tesouro Reserva', value: tesouroReserva },
    ].filter((d) => d.value > 0);
  }, [totais, tesouroReserva]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Carteira Danillo</h1>
            <p className="text-sm text-slate-400">
              Acompanhamento consolidado — Ações, FIIs, ETFs (USD) e Tesouro Reserva
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {['dashboard', 'acoes', 'fiis', 'etfs'].map((item) => (
              <button
                key={item}
                onClick={() => setAba(item)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                  aba === item
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </button>
            ))}
          </nav>
        </header>

        {aba === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Patrimônio Total</span>
                <p className="text-xl font-bold mt-1">
                  R$ {totais.geral.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Ações BR</span>
                <p className="text-xl font-bold mt-1">
                  R$ {totais.totalAcoes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">FIIs</span>
                <p className="text-xl font-bold mt-1">
                  R$ {totais.totalFiis.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">ETFs (em Dólar)</span>
                <p className="text-xl font-bold mt-1">
                  US$ {totais.totalEtfsUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h2 className="text-lg font-semibold mb-4">Alocação da Carteira</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={dadosGrafico}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {dadosGrafico.map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <h2 className="text-lg font-semibold">Planejador de Aporte Mensal</h2>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Aporte do Mês (R$)</label>
                    <input
                      type="number"
                      value={aporteMensal}
                      onChange={(e) => setAporteMensal(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Cotação do Dólar (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={dolar}
                      onChange={(e) => setDolar(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">Tesouro Reserva (R$)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={tesouroReserva}
                      onChange={(e) => setTesouroReserva(Number(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {aba === 'acoes' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">Ações BR</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Setor</th>
                  <th className="py-2">Qtd</th>
                  <th className="py-2">Preço Médio</th>
                  <th className="py-2">Preço Atual</th>
                </tr>
              </thead>
              <tbody>
                {acoes.map((a) => (
                  <tr key={a.ticker} className="border-b border-slate-800/60">
                    <td className="py-2 font-semibold">{a.ticker}</td>
                    <td className="py-2 text-slate-300">{a.setor}</td>
                    <td className="py-2">{a.qtd}</td>
                    <td className="py-2">R$ {a.precoMedio.toFixed(2)}</td>
                    <td className="py-2">R$ {a.precoAtual.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {aba === 'fiis' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">Fundos Imobiliários (FIIs)</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Segmento</th>
                  <th className="py-2">Qtd</th>
                  <th className="py-2">Preço Médio</th>
                  <th className="py-2">Preço Atual</th>
                </tr>
              </thead>
              <tbody>
                {fiis.map((f) => (
                  <tr key={f.ticker} className="border-b border-slate-800/60">
                    <td className="py-2 font-semibold">{f.ticker}</td>
                    <td className="py-2 text-slate-300">{f.segmento}</td>
                    <td className="py-2">{f.qtd}</td>
                    <td className="py-2">R$ {f.precoMedio.toFixed(2)}</td>
                    <td className="py-2">R$ {f.precoAtual.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {aba === 'etfs' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
            <h2 className="text-lg font-semibold mb-4">ETFs (USD)</h2>
            <table className="w-full text-left text-sm">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Ticker</th>
                  <th className="py-2">Qtd</th>
                  <th className="py-2">Preço Médio (USD)</th>
                  <th className="py-2">Preço Atual (USD)</th>
                </tr>
              </thead>
              <tbody>
                {etfs.map((e) => (
                  <tr key={e.ticker} className="border-b border-slate-800/60">
                    <td className="py-2 font-semibold">{e.ticker}</td>
                    <td className="py-2">{e.qtd}</td>
                    <td className="py-2">US$ {e.precoMedioUSD.toFixed(2)}</td>
                    <td className="py-2">US$ {e.precoAtualUSD.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
