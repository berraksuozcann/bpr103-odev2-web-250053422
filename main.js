// main.js
import "./style.css";
import { musteriBaslat } from "./musteri.js";
import { yonetimBaslat } from "./yonetim.js";

console.log("BPR103 Ödev 2 | Su Özcan | 250053422");

const musteriBtn = document.getElementById("musteri-sekme");
const yonetimBtn = document.getElementById("yonetim-sekme");
const musteriBolum = document.getElementById("musteri");
const yonetimBolum = document.getElementById("yonetim");

function sekmeAc(sekme) {
  localStorage.setItem("odev2-sekme", sekme);
  if (sekme === "musteri") {
    musteriBolum.classList.remove("gizli");
    yonetimBolum.classList.add("gizli");
    musteriBtn.classList.add("secili");
    yonetimBtn.classList.remove("secili");
  } else {
    yonetimBolum.classList.remove("gizli");
    musteriBolum.classList.add("gizli");
    yonetimBtn.classList.add("secili");
    musteriBtn.classList.remove("secili");
    yonetimBaslat();
  }
}

musteriBtn.addEventListener("click", () => sekmeAc("musteri"));
yonetimBtn.addEventListener("click", () => sekmeAc("yonetim"));

const kayitliSekme = localStorage.getItem("odev2-sekme") || "musteri";
sekmeAc(kayitliSekme);

musteriBaslat();
