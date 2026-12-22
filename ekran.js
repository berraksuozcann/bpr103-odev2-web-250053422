// ekran.js - Sayfaya çizen fonksiyonlar

export function durumGoster(konteyner, durum, mesaj = "") {
  konteyner.innerHTML = "";
  if (durum === "yukleniyor") {
    konteyner.textContent = "Yükleniyor...";
  } else if (durum === "hata") {
    konteyner.textContent = mesaj || "Bir hata oluştu.";
  } else if (durum === "bos") {
    konteyner.textContent = mesaj || "Sonuç bulunamadı.";
  }
}

export function urunleriCiz(urunler, konteyner, doviz) {
  konteyner.innerHTML = "";
  if (!urunler || urunler.length === 0) {
    durumGoster(konteyner, "bos", "Aradığınız özelliklerde ürün bulunamadı.");
    return;
  }

  urunler.forEach(urun => {
    const kart = document.createElement("article");
    kart.classList.add("urun-karti");
    if (!urun.stokta) kart.classList.add("tukendi");

    const baslik = document.createElement("h3");
    baslik.textContent = urun.ad;
    kart.append(baslik);

    const aciklama = document.createElement("p");
    aciklama.textContent = urun.aciklama;
    kart.append(aciklama);

    const kategori = document.createElement("p");
    kategori.textContent = urun.kategori;
    kart.append(kategori);

    if (urun.vejetaryen) {
      const etiket = document.createElement("span");
      etiket.textContent = "Vejetaryen";
      etiket.classList.add("vejetaryen");
      kart.append(etiket);
    }

    const fiyat = document.createElement("p");
    let fiyatMetin = `${urun.fiyat} TL`;
    if (doviz) {
      const eur = (urun.fiyat * doviz.eur).toFixed(2).replace(".", ",");
      const usd = (urun.fiyat * doviz.usd).toFixed(2).replace(".", ",");
      fiyatMetin += ` · ≈ ${eur} € · ≈ ${usd} $`;
    }
    fiyat.textContent = fiyatMetin;
    kart.append(fiyat);

    if (!urun.stokta) {
      const tukendi = document.createElement("p");
      tukendi.textContent = "Tükendi";
      tukendi.style.color = "red";
      kart.append(tukendi);
    }

    const buton = document.createElement("button");
    buton.textContent = "Sepete ekle";
    buton.dataset.id = urun.id;
    buton.disabled = !urun.stokta;
    buton.classList.add("sepete-ekle");
    kart.append(buton);

    konteyner.append(kart);
  });
}

export function sepetiCiz(sepet, tumUrunler, konteyner) {
  konteyner.innerHTML = "";
  if (sepet.length === 0) {
    konteyner.textContent = "Sepetiniz boş.";
    return;
  }

  let toplam = 0;
  sepet.forEach(item => {
    const urun = tumUrunler.find(u => u.id === item.urunId);
    if (!urun) return;
    const satir = document.createElement("div");
    satir.textContent = `${urun.ad} x${item.adet} = ${urun.fiyat * item.adet} TL`;
    konteyner.append(satir);
    toplam += urun.fiyat * item.adet;
  });

  const toplamP = document.createElement("p");
  toplamP.textContent = `Toplam: ${toplam} TL`;
  konteyner.append(toplamP);

  const uyari = document.createElement("p");
  uyari.textContent = "Kesin tutar sipariş onayında gösterilir.";
  uyari.style.fontSize = "0.85rem";
  konteyner.append(uyari);
}
