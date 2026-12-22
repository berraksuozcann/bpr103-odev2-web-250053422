// doviz.js
export async function dovizKurlariGetir() {
  try {
    const cevap = await fetch("https://api.frankfurter.dev/v1/latest?base=TRY&symbols=EUR,USD");
    if (!cevap.ok) throw new Error();
    const veri = await cevap.json();
    return { eur: veri.rates.EUR, usd: veri.rates.USD, tarih: veri.date };
  } catch {
    return null;
  }
}
