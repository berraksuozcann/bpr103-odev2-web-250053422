// musteri.js - Gelişmiş sürüm
import { urunleriGetir, siparisGonder, siparisGetir } from "./api.js";
import { dovizKurlariGetir } from "./doviz.js";
import { urunleriCiz, sepetiCiz, durumGoster } from "./ekran.js";
import confetti from "canvas-confetti";

let tumUrunler = [];
let sepet = JSON.parse(localStorage.getItem("odev2-sepet") || "[]");
let doviz = null;
let mevcutFiltreler = {};

const urunListesi = document.getElementById("urun-listesi");
const sepetKonteyner = document.getElementById("sepet");
const istekYoluEl = document.getElementById("istek-yolu");
const dovizUyari = document.getElementById("doviz-uyari");

const KATEGORILER = ["kahve", "soguk-icecek", "tatli", "atistirmalik"];

function filtreArayuzuOlustur() {
  const filtreDiv = document.querySelector(".filtreler");
  filtreDiv.innerHTML = "";

  const tumuBtn = document.createElement("button");
  tumuBtn.textContent = "Tümü";
  tumuBtn.dataset.kategori = "";
  tumuBtn.classList.add("filtre-btn", "secili");
  filtreDiv.append(tumuBtn);

  KATEGORILER.forEach(k => {
    const btn = document.createElement("button");
    btn.textContent = k;
    btn.dataset.kategori = k;
    btn.classList.add("filtre-btn");
    filtreDiv.append(btn);
  });

  const aramaForm = document.createElement("form");
  aramaForm.innerHTML = `<input type="search" id="arama" placeholder="Ara..."><button type="submit">Ara</button>`;
  filtreDiv.append(aramaForm);

  const vejetaryenBtn = document.createElement("button");
  vejetaryenBtn.textContent = "Yalnızca vejetaryen";
  vejetaryenBtn.id = "vejetaryen-btn";
  filtreDiv.append(vejetaryenBtn);

  const stoktaBtn = document.createElement("button");
  stoktaBtn.textContent = "Yalnızca stokta";
  stoktaBtn.id = "stokta-btn";
  filtreDiv.append(stoktaBtn);

  const siralaArtan = document.createElement("button");
  siralaArtan.textContent = "Fiyat artan";
  siralaArtan.dataset.sirala = "fiyat-artan";
  filtreDiv.append(siralaArtan);

  const siralaAzalan = document.createElement("button");
  siralaAzalan.textContent = "Fiyat azalan";
  siralaAzalan.dataset.sirala = "fiyat-azalan";
  filtreDiv.append(siralaAzalan);
}

async function urunleriYukle() {
  durumGoster(urunListesi, "yukleniyor");
  const yol = "/api/urunler" + (Object.keys(mevcutFiltreler).length ? "?" + new URLSearchParams(mevcutFiltreler).toString() : "");
  istekYoluEl.textContent = "İstek: " + yol;

  try {
    const urunler = await urunleriGetir(mevcutFiltreler);
    urunleriCiz(urunler, urunListesi, doviz);
  } catch (hata) {
    durumGoster(urunListesi, "hata", hata.message);
  }
}

export async function musteriBaslat() {
  filtreArayuzuOlustur();
  durumGoster(urunListesi, "yukleniyor");

  try {
    const [urunler, kurlar] = await Promise.all([urunleriGetir(), dovizKurlariGetir()]);
    tumUrunler = urunler;
    doviz = kurlar;
    dovizUyari.textContent = doviz ? `Kurlar (${doviz.tarih})` : "Döviz kurları şu an alınamıyor.";
    urunleriCiz(urunler, urunListesi, doviz);
    sepetiCiz(sepet, tumUrunler, sepetKonteyner);
  } catch (hata) {
    durumGoster(urunListesi, "hata", hata.message);
  }

  document.addEventListener("click", async (e) => {
    if (e.target.classList.contains("filtre-btn")) {
      document.querySelectorAll(".filtre-btn").forEach(b => b.classList.remove("secili"));
      e.target.classList.add("secili");
      mevcutFiltreler.kategori = e.target.dataset.kategori || undefined;
      if (!mevcutFiltreler.kategori) delete mevcutFiltreler.kategori;
      urunleriYukle();
    }
    if (e.target.id === "vejetaryen-btn") {
      mevcutFiltreler.vejetaryen = mevcutFiltreler.vejetaryen ? undefined : "true";
      if (!mevcutFiltreler.vejetaryen) delete mevcutFiltreler.vejetaryen;
      e.target.classList.toggle("secili");
      urunleriYukle();
    }
    if (e.target.id === "stokta-btn") {
      mevcutFiltreler.stokta = mevcutFiltreler.stokta ? undefined : "true";
      if (!mevcutFiltreler.stokta) delete mevcutFiltreler.stokta;
      e.target.classList.toggle("secili");
      urunleriYukle();
    }
    if (e.target.dataset.sirala) {
      mevcutFiltreler.sirala = e.target.dataset.sirala;
      urunleriYukle();
    }
    if (e.target.classList.contains("sepete-ekle")) {
      const id = Number(e.target.dataset.id);
      const mevcut = sepet.find(s => s.urunId === id);
      if (mevcut) mevcut.adet = Math.min(10, mevcut.adet + 1);
      else sepet.push({ urunId: id, adet: 1 });
      localStorage.setItem("odev2-sepet", JSON.stringify(sepet));
      sepetiCiz(sepet, tumUrunler, sepetKonteyner);
    }
  });

  document.querySelector(".filtreler form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const ara = document.getElementById("arama").value.trim();
    if (ara) mevcutFiltreler.ara = ara;
    else delete mevcutFiltreler.ara;
    urunleriYukle();
  });
}

export async function siparisVer(masaNo) {
  if (sepet.length === 0) return alert("Sepet boş.");
  try {
    const sonuc = await siparisGonder({
      masaNo: Number(masaNo),
      kalemler: sepet.map(s => ({ urunId: s.urunId, adet: Number(s.adet) }))
    });
    confetti();
    sepet = [];
    localStorage.setItem("odev2-sepet", "[]");
    localStorage.setItem("odev2-sonSiparis", sonuc.id);
    sepetiCiz(sepet, tumUrunler, sepetKonteyner);
    alert(`Sipariş no: ${sonuc.id}\nToplam: ${sonuc.toplam} TL\nDurum: Hazırlanıyor`);
  } catch (hata) {
    alert([hata.message, ...(hata.ayrintilar || [])].join("\n"));
  }
}
