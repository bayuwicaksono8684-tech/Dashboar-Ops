export const SPREADSHEET_ID = '1NWPME_1D0U174U1ao5jSQkRTkiPx1qoC9bgo3eKlj0Q';
export const SPREADSHEET_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit?usp=drivesdk`;

export function formatRupiahCompact(value: number, unitCase: 'Jt' | 'jt' = 'Jt'): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    return `${sign}Rp${(abs / 1_000_000_000).toFixed(2).replace('.', ',')} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(2).replace('.', ',')} ${unitCase}`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

export function formatRupiahRbJt(value: number): string {
  const abs = Math.abs(value || 0);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000_000) {
    const m = (abs / 1_000_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1');
    return `${sign}Rp${m} M`;
  }
  if (abs >= 1_000_000) {
    const jt = (abs / 1_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1');
    return `${sign}Rp${jt} Jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    if (rb >= 1_000) {
      const jt = (abs / 1_000_000).toFixed(2).replace('.', ',').replace(/,00$/, '').replace(/(,\d)0$/, '$1');
      return `${sign}Rp${jt} Jt`;
    }
    return `${sign}Rp${rb.toLocaleString('id-ID')} Rb`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

export function formatRupiahHalfUp(value: number, unitCase: 'Jt' | 'jt' = 'jt'): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  const roundHalfUpFrom2Decimals = (scaled: number) => {
    const fixed2 = Math.round(scaled * 100) / 100;
    return Math.floor(fixed2 + 0.5);
  };
  if (abs >= 1_000_000_000) {
    const roundedM = roundHalfUpFrom2Decimals(abs / 1_000_000_000);
    return `${sign}Rp${roundedM.toLocaleString('id-ID')} M`;
  }
  if (abs >= 1_000_000) {
    const roundedJt = roundHalfUpFrom2Decimals(abs / 1_000_000);
    return `${sign}Rp${roundedJt.toLocaleString('id-ID')} ${unitCase}`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

export function formatSqmCompact(value: number, decimals = 3): string {
  const abs = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (abs >= 1_000_000) {
    return `${sign}Rp${(abs / 1_000_000).toFixed(decimals).replace('.', ',')} Jt`;
  }
  if (abs >= 1_000) {
    const rb = Math.round(abs / 1_000);
    if (rb >= 1_000) {
      return `${sign}Rp${(abs / 1_000_000).toFixed(decimals).replace('.', ',')} Jt`;
    }
    return `${sign}Rp${rb.toLocaleString('id-ID')} Rb`;
  }
  return `${sign}Rp${Math.round(abs).toLocaleString('id-ID')}`;
}

export function formatPercentId(value: number): string {
  return `${value.toFixed(2).replace('.', ',')}%`;
}

export function formatNumberId(value: number): string {
  return Math.round(value).toLocaleString('id-ID');
}

export function formatJutaOnly(value: number): string {
  const sign = value < 0 ? '-' : '';
  const millions = Math.abs(value) / 1_000_000;
  const formatted = millions.toLocaleString('id-ID', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${sign}Rp${formatted} jt`;
}

export function formatRupiahFull(value: number): string {
  const sign = value < 0 ? '-' : '';
  return `${sign}Rp ${Math.round(Math.abs(value)).toLocaleString('id-ID')}`;
}
