export function formatBRL(valor) {
  const num = Number(valor || 0);
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export function formatUSD(valor) {
  const num = Number(valor || 0);
  return num.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function formatInteiroCompleto(valor) {
  if (valor === null || valor === undefined || Number.isNaN(Number(valor))) return '—';
  return Math.round(Number(valor)).toLocaleString('pt-BR');
}
