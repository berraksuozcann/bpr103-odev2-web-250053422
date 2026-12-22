// yonetim.js - Yönetim sekmesi
import { istatistikGetir, urunleriGetir, siparisleriGetir, istekGonder } from "./api.js";
import { durumGoster } from "./ekran.js";

const KATEGORILER = ["kahve", "soguk-icecek", "tatli", "atistirmalik"];

export async function yonetimBaslat() {
  await istatistikleriYukle();
  await urunYonetiminiYukle();
  await siparisPaneliniYukle();
}

async function istatistikleriYukle() {
  const div = document.getElementById("istatistikler");
  durumGoster(div, "yukleniyor");
  try {
    const v = await istatistikGetir();
    div.innerHTML = "";
    ["Ürün sayısı: " + v.urunSayisi, "Ortalama: " + v.ortalamaFiyat + " TL", "Stokta yok: " + v.stoktaOlmayan].forEach(t => {
      const p = document.createElement("p");
      p.textContent = t;
      div.append(p);
    });
  } catch (e) {
    durumGoster(div, "hata", e.message);
  }
}

async function urunYonetiminiYukle() {
  const div = document.getElementById("urun-yonetim");
  div.innerHTML = "<h3>Ürün Yönetimi</h3><div id='urun-form'></div><div id='urun-liste-yonetim'></div>";
  // Form ve liste burada genişletilebilir
}

async function siparisPaneliniYukle() {
  const div = document.getElementById("siparis-paneli");
  durumGoster(div, "yukleniyor");
  try {
    const siparisler = await siparisleriGetir();
    div.innerHTML = "<h3>Siparişler</h3>";
    if (siparisler.length === 0) {
      div.textContent += "Henüz sipariş yok.";
      return;
    }
    siparisler.forEach(s => {
      const p = document.createElement("p");
      p.textContent = `#${s.id} Masa ${s.masaNo} - ${s.toplam} TL - ${s.durum}`;
      div.append(p);
    });
  } catch (e) {
    durumGoster(div, "hata", e.message);
  }
}
