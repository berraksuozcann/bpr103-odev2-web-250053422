// api.js
import { API_ADRESI } from "./config.js";

export async function istekGonder(yol, secenekler = {}) {
  try {
    const cevap = await fetch(API_ADRESI + yol, {
      headers: { "Content-Type": "application/json" },
      ...secenekler
    });

    if (cevap.status === 204) return null;

    const veri = await cevap.json().catch(() => ({}));

    if (!cevap.ok) {
      const hata = new Error(veri.hata || "Bir hata oluştu.");
      hata.durumKodu = cevap.status;
      hata.ayrintilar = veri.ayrintilar || [];
      throw hata;
    }

    return veri;
  } catch (hata) {
    if (!hata.durumKodu) {
      hata.message = "Sunucuya ulaşılamıyor. Biraz sonra tekrar deneyin.";
    }
    throw hata;
  }
}

export function urunleriGetir(parametreler = {}) {
  const qs = new URLSearchParams();
  Object.entries(parametreler).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") qs.append(k, v);
  });
  const sorgu = qs.toString() ? "?" + qs.toString() : "";
  return istekGonder("/api/urunler" + sorgu);
}

export function istatistikGetir() {
  return istekGonder("/api/urunler/istatistik");
}

export function siparisGonder(veri) {
  return istekGonder("/api/siparisler", {
    method: "POST",
    body: JSON.stringify(veri)
  });
}

export function siparisGetir(id) {
  return istekGonder(`/api/siparisler/${id}`);
}

export function siparisleriGetir(durum) {
  const qs = durum ? `?durum=${durum}` : "";
  return istekGonder("/api/siparisler" + qs);
}
