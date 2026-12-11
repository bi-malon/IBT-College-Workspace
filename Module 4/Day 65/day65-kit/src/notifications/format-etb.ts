// If you already have Day 52's formatEtb, DELETE this file and import yours instead —
// one formatter, used by the API and the email alike.
export function formatEtb(santim: number): string {
  return `${(santim / 100).toFixed(2)} ETB`;
}
