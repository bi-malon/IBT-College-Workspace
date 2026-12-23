/** Santim -> "240.00 ETB". The only place santim is divided by 100. */
export const formatEtb = (santim: number): string =>
  `${(santim / 100).toFixed(2)} ETB`;
