import React, { useEffect, useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { formatBRL, formatUSD, formatInteiroCompleto } from './utils/formatters';
import { calcularModelosAtivo } from './utils/valuationEngine';

const STORAGE_KEY = 'carteira_danillo_state_v1';

const DEFAULT_VALUATION = [
  { ticker: 'BBAS3', classe: 'ACAO_BR', setor: 'Bancos', precoAtual: 27.5, lpa: 6.2, dpa: 2.6, dpaTtm: 2.6, dpaMedio5a: 2.3, crescimentoPct: 8, payout: 0.45, gProj1a: 0.05, gReal: 0.02, cvm: { lucroLiquido: 37000000000, patrimonioLiquido: 180000000000, cotasOuAcoes: 5720000000 } },
  { ticker: 'BBSE3', classe: 'ACAO_BR', setor: 'Seguros', precoAtual: 35.0, lpa: 4.1, dpa: 3.4, dpaTtm: 3.4, dpaMedio5a: 3.0, crescimentoPct: 7, payout: 0.85, gProj1a: 0.05, gReal: 0.02, cvm: { lucroLiquido: 8100000000, patrimonioLiquido: 11000000000, cotasOuAcoes: 2000000000 } },
  { ticker: 'ITSA4', classe: 'ACAO_BR', setor: 'Holdings', precoAtual: 10.2, lpa: 1.4, dpa: 0.8, dpaTtm: 0.8, dpaMedio5a: 0.7, crescimentoPct: 6, payout: 0.45, gProj1a: 0.05, gReal: 0.02, cvm: { lucroLiquido: 14500000000, patrimonioLiquido: 85000000000, cotasOuAcoes: 10500000000 } },
  { ticker: 'TAEE11', classe: 'ACAO_BR', setor: 'Energia', precoAtual: 34.0, lpa: 3.8, dpa: 3.1, dpaTtm: 3.1, dpaMedio5a: 3.2, crescimentoPct: 4, payout: 0.75, gProj1a: 0.03, gReal: 0.015, cvm: { lucroLiquido: 1300000000, patrimonioLiquido: 6800000000, cotasOuAcoes: 1033000000 } },
  { ticker: 'SAPR4', classe: 'ACAO_BR', setor: 'Saneamento', precoAtual: 5.6, lpa: 1.0, dpa: 0.42, dpaTtm: 0.42, dpaMedio5a: 0.38, crescimentoPct: 6, payout: 0.4, gProj1a: 0.04, gReal: 0.02, cvm: { lucroLiquido: 1500000000, patrimonioLiquido: 10200000000, cotasOuAcoes: 1510000000 } },
  { ticker: 'KNCR11', classe: 'FII', setor: 'Papel', precoAtual: 102.0, lpa: 0, dpa: 11.4, dpaTtm: 11.4, dpaMedio5a: 11.0, crescimentoPct: 2, payout: 0.95, gProj1a: 0.01, gReal: 0.005, cvm: { lucroLiquido: 0, patrimonioLiquido: 6800000000, cotasOuAcoes: 66000000 } },
  { ticker: 'MXRF11', classe: 'FII', setor: 'Papel', precoAtual: 9.8, lpa: 0, dpa: 1.14, dpaTtm: 1.14, dpaMedio5a: 1.12, crescimentoPct: 2, payout: 0.95, gProj1a: 0.01, gReal: 0.005, cvm: { lucroLiquido: 0, patrimonioLiquido: 4200000000, cotasOuAcoes: 430000000 } },
  { ticker: 'HGLG11', classe: 'FII', setor: 'Logística', precoAtual: 162.0, lpa: 0, dpa: 13.2, dpaTtm: 13.2, dpaMedio5a: 12.8, crescimentoPct: 3, payout: 0.95, gProj1a: 0.01, gReal: 0.005, cvm: { lucroLiquido: 0, patrimonioLiquido: 5100000000, cotasOuAcoes: 33800000 } },
  { ticker: 'XPML11', classe: 'FII', setor: 'Shopping', precoAtual: 106.0, lpa: 0, dpa: 10.8, dpaTtm: 10.8, dpaMedio5a: 10.2, crescimentoPct: 3, payout: 0.95, gProj1a: 0.01, gReal: 0.005, cvm: { lucroLiquido: 0, patrimonioLiquido: 6400000000, cotasOuAcoes: 56000000 } },
];

const DEFAULT_SLOTS = {
  acoes: [
    { id: 'a1', ticker: 'BBAS3', metaPct: 20, comparadores: [] },
    { id: 'a2', ticker: 'BBSE3', metaPct: 20, comparadores: [] },
    { id: 'a3', ticker: 'ITSA4', metaPct: 20, comparadores: [] },
    { id: 'a4', ticker: 'TAEE11', metaPct: 20, comparadores: [] },
    { id: 'a5', ticker: 'SAPR4', metaPct: 20, comparadores: [] },
  ],
  fiis: [
    { id: 'f1', ticker: 'KNCR11', metaPct: 30 },
    { id: 'f2', ticker: 'MXRF11', metaPct: 25 },
    { id: 'f3', ticker: 'HGLG11', metaPct: 25 },
    { id: 'f4', ticker: 'XPML11', metaPct: 20 },
  ],
  etfs: [
    { id: 'e1', ticker: 'VOO', metaPct: 60 },
    { id: 'e2', ticker: 'SCHD', metaPct: 40 },
  ],
  rendaFixa: [
    { id: 'rf1', nome: 'Renda Fixa (Reserva / Tesouro)', saldoBRL: 601.83, metaPct: 100 },
  ],
};

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#06b6d4'];

export default function CarteiraDanillo() {
  const [aba, setAba] = useState('consolidado');
  const [usdBrl, setUsdBrl] = useState(5.8);
  const [aporteMensal, setAporteMensal] = useState(1500);

  const [filtrosValuation, setFiltrosValuation] = useState({
    bazin: true,
    gordon: true,
    lynch: true,
    projetivo: true,
  });

  const [paramsValuation, setParamsValuation] = useState({
    bazin_dy_min: 0.06,
    taxa_livre_risco_real: 0.06,
    spread_real_gordon: 0.03,
    trava_g_real_max: 0.04,
    projetivo_dy_alvo: 0.06,
    minModelosComprar: 2,
    margemMinPct: 0,
    g_real_padrao: 0.02,
  });

  const [ativosValuation, setAtivosValuation] = useState(DEFAULT_VALUATION);
  const [operacoes, setOperacoes] = useState([]);
  const [slots, setSlots] = useState(DEFAULT_SLOTS);
  const [ativoSelecionadoModal, setAtivoSelecionadoModal] = useState(null);
  const [novoAtivo, setNovoAtivo] = useState({ ticker: '', classe: 'ACAO_BR', setor: '', precoAtual: 0, lpa: 0, dpa: 0 });
  const [novaOp, setNovaOp] = useState({ tipo: 'COMPRA', ticker: 'BBAS3', qtd: 1, preco: 0, moeda: 'BRL' });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.ativosValuation) setAtivosValuation(parsed.ativosValuation);
        if (parsed.operacoes) setOperacoes(parsed.operacoes);
        if (parsed.slots) setSlots(parsed.slots);
        if (parsed.usdBrl) setUsdBrl(parsed.usdBrl);
        if (parsed.aporteMensal) setAporteMensal(parsed.aporteMensal);
        if (parsed.filtrosValuation) setFiltrosValuation(parsed.filtrosValuation);
        if (parsed.paramsValuation) setParamsValuation(parsed.paramsValuation);
      }
    } catch {
      // ignora erro de storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ativosValuation,
          operacoes,
          slots,
          usdBrl,
          aporteMensal,
          filtrosValuation,
          paramsValuation,
        })
      );
    } catch {
      // ignora erro de storage
    }
  }, [ativosValuation, operacoes, slots, usdBrl, aporteMensal, filtrosValuation, paramsValuation]);

  const posicoes = useMemo(() => {
    const mapa = {};
    for (const op of operacoes) {
      if (!mapa[op.ticker]) {
        mapa[op.ticker] = { ticker: op.ticker, moeda: op.moeda || 'BRL', qtd: 0, custoTotal: 0 };
      }
      if (op.tipo === 'COMPRA') {
        mapa[op.ticker].qtd += Number(op.qtd);
        mapa[op.ticker].custoTotal += Number(op.qtd) * Number(op.preco);
      } else if (op.tipo === 'VENDA') {
        const pm = mapa[op.ticker].qtd > 0 ? mapa[op.ticker].custoTotal / mapa[op.ticker].qtd : 0;
        mapa[op.ticker].qtd = Math.max(0, mapa[op.ticker].qtd - Number(op.qtd));
        mapa[op.ticker].custoTotal = mapa[op.ticker].qtd * pm;
      }
    }
    return mapa;
  }, [operacoes]);

  const ativosComCalculo = useMemo(() => {
    return ativosValuation.map((a) => ({
      ...a,
      calc: calcularModelosAtivo(a, filtrosValuation, paramsValuation),
    }));
  }, [ativosValuation, filtrosValuation, paramsValuation]);

  const resumoPatrimonio = useMemo(() => {
    const rendaFixaBRL = slots.rendaFixa.reduce((acc, item) => acc + Number(item.saldoBRL || 0), 0);
    let acoesBRL = 0;
    let fiisBRL = 0;
    let etfsUSD = 0;

    for (const a of ativosValuation) {
      const pos = posicoes[a.ticker];
      if (!pos || pos.qtd <= 0) continue;
      if (a.classe === 'ACAO_BR') acoesBRL += pos.qtd * Number(a.precoAtual || 0);
      if (a.classe === 'FII') fiisBRL += pos.qtd * Number(a.precoAtual || 0);
    }

    for (const e of slots.etfs) {
      const pos = posicoes[e.ticker];
      const precoUSD = e.ticker === 'VOO' ? 540 : e.ticker === 'SCHD' ? 84 : 100;
      if (pos && pos.qtd > 0) etfsUSD += pos.qtd * precoUSD;
    }

    const etfsBRL = etfsUSD * usdBrl;
    const totalBRL = acoesBRL + fiisBRL + etfsBRL + rendaFixaBRL;
    return { acoesBRL, fiisBRL, etfsUSD, etfsBRL, rendaFixaBRL, totalBRL };
  }, [ativosValuation, posicoes, slots, usdBrl]);

  const sugestaoAporte = useMemo(() => {
    const orcamentoAcoes = aporteMensal * 0.35;
    const orcamentoFiis = aporteMensal * 0.35;
    const orcamentoEtfs = aporteMensal * 0.2;
    let sobraRF = aporteMensal * 0.1;

    const itensAcoes = slots.acoes.map((slot) => {
      const candidatos = [slot.ticker, ...(slot.comparadores || [])]
        .map((tk) => ativosComCalculo.find((x) => x.ticker === tk))
        .filter(Boolean);
      const aprovados = candidatos.filter((c) => c.calc.semaforo === 'COMPRAR');
      const melhor = (aprovados.length ? aprovados : candidatos).sort(
        (a, b) => b.calc.aprovados - a.calc.aprovados
      )[0];
      const valorAlvo = (orcamentoAcoes * Number(slot.metaPct || 0)) / 100;
      const preco = Number(melhor?.precoAtual || 0);
      const qtdSugerida = melhor && melhor.calc.semaforo === 'COMPRAR' && preco > 0 ? Math.floor(valorAlvo / preco) : 0;
      const gasto = qtdSugerida * preco;
      sobraRF += Math.max(0, valorAlvo - gasto);
      return { slot, melhor, valorAlvo, qtdSugerida, gasto };
    });

    const itensFiis = slots.fiis.map((slot) => {
      const ativo = ativosComCalculo.find((x) => x.ticker === slot.ticker);
      const valorAlvo = (orcamentoFiis * Number(slot.metaPct || 0)) / 100;
      const preco = Number(ativo?.precoAtual || 0);
      const qtdSugerida = ativo && ativo.calc.semaforo === 'COMPRAR' && preco > 0 ? Math.floor(valorAlvo / preco) : 0;
      const gasto = qtdSugerida * preco;
      sobraRF += Math.max(0, valorAlvo - gasto);
      return { slot, ativo, valorAlvo, qtdSugerida, gasto };
    });

    const itensEtfs = slots.etfs.map((slot) => {
      const meta = slot.ticker === 'VOO' ? 60 : slot.ticker === 'SCHD' ? 40 : Number(slot.metaPct || 0);
      const valorAlvoBRL = (orcamentoEtfs * meta) / 100;
      return { slot, meta, valorAlvoBRL, valorAlvoUSD: usdBrl > 0 ? valorAlvoBRL / usdBrl : 0 };
    });

    return { itensAcoes, itensFiis, itensEtfs, sobraRF };
  }, [aporteMensal, slots, ativosComCalculo, usdBrl]);

  function adicionarOperacao(e) {
    e.preventDefault();
    if (!novaOp.ticker || Number(novaOp.qtd) <= 0) return;
    setOperacoes((prev) => [...prev, { ...novaOp, id: Date.now() }]);
  }

  function adicionarAtivoValuation(e) {
    e.preventDefault();
    if (!novoAtivo.ticker.trim()) return;
    setAtivosValuation((prev) => [
      ...prev,
      {
        ...novoAtivo,
        ticker: novoAtivo.ticker.toUpperCase().trim(),
        dpaTtm: Number(novoAtivo.dpa || 0),
        dpaMedio5a: Number(novoAtivo.dpa || 0),
        crescimentoPct: 5,
        payout: 0.5,
        gProj1a: 0.04,
        gReal: 0.02,
        cvm: { lucroLiquido: 0, patrimonioLiquido: 0, cotasOuAcoes: 0 },
      },
    ]);
    setNovoAtivo({ ticker: '', classe: 'ACAO_BR', setor: '', precoAtual: 0, lpa: 0, dpa: 0 });
  }

  function zerarCarteiraToda() {
    if (!window.confirm('Tem certeza que deseja zerar toda a carteira e lançamentos?')) return;
    setOperacoes([]);
    localStorage.removeItem(STORAGE_KEY);
  }

  const dadosGrafico = [
    { name: 'Ações BR', value: resumoPatrimonio.acoesBRL },
    { name: 'FIIs', value: resumoPatrimonio.fiisBRL },
    { name: 'ETFs (USD->BRL)', value: resumoPatrimonio.etfsBRL },
    { name: 'Renda Fixa', value: resumoPatrimonio.rendaFixaBRL },
  ].filter((d) => d.value > 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Carteira Danillo</h1>
            <p className="text-sm text-slate-400">
              Câmbio USD/BRL: R$ {usdBrl.toFixed(2)} • Pronto para Vercel
            </p>
          </div>
          <nav className="flex flex-wrap gap-2">
            {[
              ['consolidado', 'Consolidado'],
              ['lancamentos', 'Lançamentos'],
              ['valuation', 'Valuation'],
              ['cvm', 'Raio-X CVM'],
              ['aportes', 'Aportes & Config'],
            ].map(([id, label]) => (
              <button
                key={id}
                onClick={() => setAba(id)}
                className={`px-3.5 py-2 rounded-lg text-sm font-medium ${
                  aba === id ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        {aba === 'consolidado' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Patrimônio Total</span>
                <p className="text-xl font-bold mt-1">{formatBRL(resumoPatrimonio.totalBRL)}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">Ações BR</span>
                <p className="text-xl font-bold mt-1">{formatBRL(resumoPatrimonio.acoesBRL)}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">FIIs</span>
                <p className="text-xl font-bold mt-1">{formatBRL(resumoPatrimonio.fiisBRL)}</p>
              </div>
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <span className="text-xs text-slate-400">ETFs (USD) / Renda Fixa</span>
                <p className="text-xl font-bold mt-1">{formatUSD(resumoPatrimonio.etfsUSD)}</p>
                <p className="text-xs text-slate-400">RF: {formatBRL(resumoPatrimonio.rendaFixaBRL)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h2 className="font-semibold mb-3">Alocação Atual</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={dadosGrafico} dataKey="value" nameKey="name" outerRadius={80} label>
                        {dadosGrafico.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <h2 className="font-semibold">Compras Sugeridas no Aporte do Mês</h2>
                <div className="text-sm space-y-2 max-h-64 overflow-y-auto">
                  {sugestaoAporte.itensAcoes.map((item) => (
                    <div key={item.slot.id} className="flex justify-between border-b border-slate-800 pb-1">
                      <span>{item.melhor?.ticker || item.slot.ticker} (Ação)</span>
                      <span className="text-emerald-400 font-semibold">{item.qtdSugerida} un</span>
                    </div>
                  ))}
                  {sugestaoAporte.itensFiis.map((item) => (
                    <div key={item.slot.id} className="flex justify-between border-b border-slate-800 pb-1">
                      <span>{item.slot.ticker} (FII)</span>
                      <span className="text-emerald-400 font-semibold">{item.qtdSugerida} cotas</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1">
                    <span>Sobra para Renda Fixa</span>
                    <span className="text-blue-400 font-semibold">{formatBRL(sugestaoAporte.sobraRF)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {aba === 'lancamentos' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <form onSubmit={adicionarOperacao} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
              <h2 className="font-semibold">Novo Lançamento</h2>
              <select
                value={novaOp.tipo}
                onChange={(e) => setNovaOp({ ...novaOp, tipo: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              >
                <option value="COMPRA">COMPRA</option>
                <option value="VENDA">VENDA</option>
                <option value="DIVIDENDO">DIVIDENDO</option>
                <option value="JCP">JCP</option>
              </select>
              <select
                value={novaOp.ticker}
                onChange={(e) => setNovaOp({ ...novaOp, ticker: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              >
                <optgroup label="Valuation (Ações & FIIs)">
                  {ativosValuation.map((a) => (
                    <option key={a.ticker} value={a.ticker}>
                      {a.ticker}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="ETFs (USD)">
                  <option value="VOO">VOO</option>
                  <option value="SCHD">SCHD</option>
                </optgroup>
              </select>
              <input
                type="number"
                step="any"
                placeholder="Quantidade"
                value={novaOp.qtd}
                onChange={(e) => setNovaOp({ ...novaOp, qtd: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
              <input
                type="number"
                step="any"
                placeholder="Preço unitário"
                value={novaOp.preco}
                onChange={(e) => setNovaOp({ ...novaOp, preco: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
              <button className="w-full bg-blue-600 hover:bg-blue-500 rounded-lg py-2 font-medium">
                Salvar Lançamento
              </button>
            </form>

            <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
              <h2 className="font-semibold mb-3">Histórico de Operações</h2>
              <table className="w-full text-sm text-left">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Tipo</th>
                    <th className="py-2">Ativo</th>
                    <th className="py-2">Qtd</th>
                    <th className="py-2">Preço</th>
                  </tr>
                </thead>
                <tbody>
                  {operacoes.map((op) => (
                    <tr key={op.id} className="border-b border-slate-800/60">
                      <td className="py-2">{op.tipo}</td>
                      <td className="py-2 font-semibold">{op.ticker}</td>
                      <td className="py-2">{op.qtd}</td>
                      <td className="py-2">{Number(op.preco).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {aba === 'valuation' && (
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap gap-3 text-sm">
                {[
                  ['bazin', 'Bazin'],
                  ['gordon', 'Gordon'],
                  ['lynch', 'Peter Lynch'],
                  ['projetivo', 'Teto Projetivo'],
                ].map(([key, label]) => (
                  <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={filtrosValuation[key]}
                      onChange={(e) => setFiltrosValuation({ ...filtrosValuation, [key]: e.target.checked })}
                    />
                    {label}
                  </label>
                ))}
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span>Mín. modelos:</span>
                <input
                  type="number"
                  min={1}
                  max={4}
                  value={paramsValuation.minModelosComprar}
                  onChange={(e) =>
                    setParamsValuation({ ...paramsValuation, minModelosComprar: Number(e.target.value) })
                  }
                  className="w-16 bg-slate-950 border border-slate-700 rounded px-2 py-1"
                />
              </div>
            </div>

            <form onSubmit={adicionarAtivoValuation} className="bg-slate-900 border border-slate-800 rounded-xl p-4 grid grid-cols-2 md:grid-cols-6 gap-2">
              <input
                placeholder="Ticker"
                value={novoAtivo.ticker}
                onChange={(e) => setNovoAtivo({ ...novoAtivo, ticker: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              />
              <select
                value={novoAtivo.classe}
                onChange={(e) => setNovoAtivo({ ...novoAtivo, classe: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              >
                <option value="ACAO_BR">Ação BR</option>
                <option value="FII">FII</option>
              </select>
              <input
                placeholder="Setor"
                value={novoAtivo.setor}
                onChange={(e) => setNovoAtivo({ ...novoAtivo, setor: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="any"
                placeholder="Preço"
                value={novoAtivo.precoAtual}
                onChange={(e) => setNovoAtivo({ ...novoAtivo, precoAtual: Number(e.target.value) })}
                className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              />
              <input
                type="number"
                step="any"
                placeholder="DPA"
                value={novoAtivo.dpa}
                onChange={(e) => setNovoAtivo({ ...novoAtivo, dpa: Number(e.target.value) })}
                className="bg-slate-950 border border-slate-700 rounded px-3 py-2 text-sm"
              />
              <button className="bg-emerald-600 hover:bg-emerald-500 rounded px-3 py-2 text-sm font-medium">
                + Adicionar
              </button>
            </form>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-slate-400 border-b border-slate-800">
                  <tr>
                    <th className="py-2">Ativo</th>
                    <th className="py-2">Preço</th>
                    <th className="py-2">Bazin</th>
                    <th className="py-2">Gordon</th>
                    <th className="py-2">Lynch</th>
                    <th className="py-2">Projetivo</th>
                    <th className="py-2">Semáforo</th>
                    <th className="py-2">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {ativosComCalculo.map((a) => (
                    <tr key={a.ticker} className="border-b border-slate-800/60">
                      <td className="py-2">
                        <button
                          onClick={() => setAtivoSelecionadoModal(a)}
                          className="font-semibold text-blue-400 hover:underline"
                        >
                          {a.ticker}
                        </button>
                      </td>
                      <td className="py-2">{formatBRL(a.precoAtual)}</td>
                      <td className="py-2">{formatBRL(a.calc.bazin)}</td>
                      <td className="py-2">{formatBRL(a.calc.gordon)}</td>
                      <td className="py-2">{formatBRL(a.calc.lynch)}</td>
                      <td className="py-2">{formatBRL(a.calc.projetivo)}</td>
                      <td className="py-2">
                        <span
                          className={`px-2 py-1 rounded text-xs font-semibold ${
                            a.calc.semaforo === 'COMPRAR'
                              ? 'bg-emerald-500/20 text-emerald-300'
                              : 'bg-amber-500/20 text-amber-300'
                          }`}
                        >
                          {a.calc.semaforo} ({a.calc.aprovados}/{a.calc.totalSelecionados})
                        </span>
                      </td>
                      <td className="py-2">
                        <button
                          onClick={() =>
                            setAtivosValuation((prev) => prev.filter((item) => item.ticker !== a.ticker))
                          }
                          className="text-rose-400 hover:underline text-xs"
                        >
                          Deletar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {aba === 'cvm' && (
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 overflow-x-auto">
            <h2 className="font-semibold mb-3">Raio-X CVM (Números Inteiros Completos)</h2>
            <table className="w-full text-sm text-left">
              <thead className="text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="py-2">Ativo</th>
                  <th className="py-2">Lucro Líquido</th>
                  <th className="py-2">Patrimônio Líquido</th>
                  <th className="py-2">Ações / Cotas</th>
                </tr>
              </thead>
              <tbody>
                {ativosValuation.map((a) => (
                  <tr key={a.ticker} className="border-b border-slate-800/60">
                    <td className="py-2 font-semibold">{a.ticker}</td>
                    <td className="py-2">{formatInteiroCompleto(a.cvm?.lucroLiquido)}</td>
                    <td className="py-2">{formatInteiroCompleto(a.cvm?.patrimonioLiquido)}</td>
                    <td className="py-2">{formatInteiroCompleto(a.cvm?.cotasOuAcoes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {aba === 'aportes' && (
          <div className="space-y-6">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-slate-400 block mb-1">Aporte Mensal (R$)</label>
                <input
                  type="number"
                  value={aporteMensal}
                  onChange={(e) => setAporteMensal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400 block mb-1">Câmbio USD/BRL</label>
                <input
                  type="number"
                  step="0.01"
                  value={usdBrl}
                  onChange={(e) => setUsdBrl(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={zerarCarteiraToda}
                  className="w-full bg-rose-700 hover:bg-rose-600 rounded-lg py-2 font-medium"
                >
                  Zerar Carteira Toda
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">Bloco 1 — Ações BR (Comparação)</h3>
                  <button
                    onClick={() =>
                      setSlots((prev) => ({
                        ...prev,
                        acoes: [...prev.acoes, { id: `a_${Date.now()}`, ticker: 'BBAS3', metaPct: 10, comparadores: [] }],
                      }))
                    }
                    className="text-xs bg-blue-600 px-3 py-1.5 rounded-lg"
                  >
                    + Novo Slot
                  </button>
                </div>
                {slots.acoes.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between border-b border-slate-800 pb-2 text-sm">
                    <span>{slot.ticker}</span>
                    <span>Meta: {slot.metaPct}%</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">Bloco 2 — FIIs</h3>
                  <button
                    onClick={() =>
                      setSlots((prev) => ({
                        ...prev,
                        fiis: [...prev.fiis, { id: `f_${Date.now()}`, ticker: 'KNCR11', metaPct: 15 }],
                      }))
                    }
                    className="text-xs bg-blue-600 px-3 py-1.5 rounded-lg"
                  >
                    + Novo Slot
                  </button>
                </div>
                {slots.fiis.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between border-b border-slate-800 pb-2 text-sm">
                    <span>{slot.ticker}</span>
                    <span>Meta: {slot.metaPct}%</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <h3 className="font-semibold">Bloco 3 — ETFs EUA (VOO 60% / SCHD 40%)</h3>
                {slots.etfs.map((slot) => (
                  <div key={slot.id} className="flex items-center justify-between border-b border-slate-800 pb-2 text-sm">
                    <span>{slot.ticker} (USD)</span>
                    <span>Meta: {slot.ticker === 'VOO' ? '60%' : '40%'}</span>
                  </div>
                ))}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold">Bloco 4 — Renda Fixa</h3>
                  <button
                    onClick={() =>
                      setSlots((prev) => ({
                        ...prev,
                        rendaFixa: [...prev.rendaFixa, { id: `rf_${Date.now()}`, nome: 'Novo Título', saldoBRL: 0, metaPct: 0 }],
                      }))
                    }
                    className="text-xs bg-blue-600 px-3 py-1.5 rounded-lg"
                  >
                    + Novo Slot
                  </button>
                </div>
                {slots.rendaFixa.map((rf) => (
                  <div key={rf.id} className="flex items-center justify-between border-b border-slate-800 pb-2 text-sm">
                    <span>{rf.nome}</span>
                    <span>{formatBRL(rf.saldoBRL)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {ativoSelecionadoModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full p-6 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-bold">Memória de Cálculo — {ativoSelecionadoModal.ticker}</h3>
                <button onClick={() => setAtivoSelecionadoModal(null)} className="text-slate-400 hover:text-white">
                  Fechar
                </button>
              </div>
              <p className="text-sm text-slate-300">Preço atual: {formatBRL(ativoSelecionadoModal.precoAtual)}</p>
              <p className="text-sm text-slate-300">Bazin: {formatBRL(ativoSelecionadoModal.calc.bazin)}</p>
              <p className="text-sm text-slate-300">
                Gordon: {formatBRL(ativoSelecionadoModal.calc.gordon)} (Trava g_real máx: {ativoSelecionadoModal.calc.travaAtivada ? 'ATIVADA' : 'Normal'})
              </p>
              <p className="text-sm text-slate-300">Peter Lynch: {formatBRL(ativoSelecionadoModal.calc.lynch)}</p>
              <p className="text-sm text-slate-300">Teto Projetivo: {formatBRL(ativoSelecionadoModal.calc.projetivo)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
