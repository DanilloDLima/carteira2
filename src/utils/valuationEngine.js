export function calcularModelosAtivo(ativo, filtros, params) {
  const preco = Number(ativo.precoAtual || 0);
  const dpa5a = Number(ativo.dpaMedio5a || ativo.dpa || 0);
  const lpa = Number(ativo.lpa || 0);
  const gRealBruto = Number(ativo.gReal ?? params.g_real_padrao ?? 0.02);
  const travaMax = Number(params.trava_g_real_max ?? 0.04);
  const spreadGordon = Number(params.spread_real_gordon ?? 0.03);
  const rfReal = Number(params.taxa_livre_risco_real ?? 0.06);
  const dyMinBazin = Number(params.bazin_dy_min ?? 0.06);
  const dyAlvoProj = Number(params.projetivo_dy_alvo ?? 0.06);

  const travaAtivada = gRealBruto > travaMax;
  const gRealUsado = Math.min(gRealBruto, travaMax);
  const kReal = rfReal + spreadGordon;
  const denomGordon = Math.max(0.01, kReal - gRealUsado);

  const bazin = dyMinBazin > 0 && dpa5a > 0 ? dpa5a / dyMinBazin : 0;
  const d1 = (ativo.dpaTtm || dpa5a) * (1 + gRealUsado);
  const gordon = d1 > 0 ? d1 / denomGordon : 0;

  const crescPct = Math.max(0, Math.min(25, Number(ativo.crescimentoPct ?? 5)));
  const dyPct = preco > 0 ? ((ativo.dpaTtm || dpa5a) / preco) * 100 : 0;
  const lynch = lpa > 0 ? lpa * ((crescPct + dyPct) / 100) * 10 : 0;

  const payout = Number(ativo.payout ?? 0.5);
  const lpaProj = lpa * (1 + Number(ativo.gProj1a ?? 0.05));
  const projetivo = dyAlvoProj > 0 ? (lpaProj * payout) / dyAlvoProj : 0;

  const modelos = {
    bazin: { valor: bazin, ok: preco > 0 && bazin >= preco * (1 - (params.margemMinPct || 0) / 100) },
    gordon: { valor: gordon, ok: preco > 0 && gordon >= preco * (1 - (params.margemMinPct || 0) / 100) },
    lynch: { valor: lynch, ok: preco > 0 && lynch >= preco * (1 - (params.margemMinPct || 0) / 100) },
    projetivo: { valor: projetivo, ok: preco > 0 && projetivo >= preco * (1 - (params.margemMinPct || 0) / 100) },
  };

  const ativosSelecionados = Object.entries(filtros).filter(([, enabled]) => enabled);
  const totalSelecionados = ativosSelecionados.length || 1;
  const aprovados = ativosSelecionados.filter(([key]) => modelos[key]?.ok).length;
  const minAprovados = Math.min(Number(params.minModelosComprar || 1), totalSelecionados);

  const semaforo = aprovados >= minAprovados ? 'COMPRAR' : 'AGUARDAR';

  return {
    bazin,
    gordon,
    lynch,
    projetivo,
    travaAtivada,
    gRealUsado,
    kReal,
    aprovados,
    totalSelecionados,
    semaforo,
  };
}
