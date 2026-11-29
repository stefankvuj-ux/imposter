// Pravila bodovanja
const BODOVI_EKIPA = 1;
const BODOVI_IMPOSTER = 2;
const BODOVI_ISLEDNIK = 1;

// Ekrani
const ekrani = document.querySelectorAll("section");
const pocetniEkran = document.getElementById("pocetni");
const ekranIgraca = document.getElementById("igraci");
const ekranPredaje = document.getElementById("predaja");
const ekranTajne = document.getElementById("tajna");
const ekranPitanja = document.getElementById("pitanje");
const ekranOtkrivanja = document.getElementById("otkrivanje");
const ekranGlasanja = document.getElementById("glasanje");
const ekranRezultata = document.getElementById("rezultat");

// Elementi
const dugmeNovaIgra = document.getElementById("nova-igra");
const dugmeNazad = document.getElementById("nazad");
const poljeIme = document.getElementById("ime-igraca");
const dugmeDodaj = document.getElementById("dodaj");
const listaIgraca = document.getElementById("lista-igraca");
const izborIslednika = document.getElementById("izbor-islednika");
const dugmePocni = document.getElementById("pocni");
const imeNaRedu = document.getElementById("ime-na-redu");
const dugmePrikazi = document.getElementById("prikazi");
const tajnaPravo = document.getElementById("tajna-pravo");
const tajnaImposterovo = document.getElementById("tajna-imposterovo");
const tajnaImposter = document.getElementById("tajna-imposter");
const tajnaStrana = document.getElementById("tajna-strana");
const dugmeTajnaDalje = document.getElementById("tajna-dalje");
const tekstPitanja = document.getElementById("tekst-pitanja");
const poljeOdgovor = document.getElementById("odgovor");
const dugmePredajDalje = document.getElementById("predaj-dalje");
const pravoPitanje = document.getElementById("pravo-pitanje");
const listaOdgovora = document.getElementById("lista-odgovora");
const uputstvo = document.getElementById("uputstvo");
const dugmeNaGlasanje = document.getElementById("na-glasanje");
const dugmadZaGlas = document.getElementById("dugmad-za-glas");
const ishod = document.getElementById("ishod");
const otkrivenImposter = document.getElementById("otkriven-imposter");
const pitanjeImpostera = document.getElementById("pitanje-impostera");
const otkrivenaStrana = document.getElementById("otkrivena-strana");
const tabela = document.getElementById("tabela");
const dugmeNovaRunda = document.getElementById("nova-runda");
const dugmePonistiBodove = document.getElementById("ponisti-bodove");

// Pitanja iz fajla pitanja.js
function pomeri(tekst, korak) {
    let rezultat = "";
    for (const znak of tekst) {
        rezultat = rezultat + String.fromCodePoint(znak.codePointAt(0) + korak);
    }
    return rezultat;
}

const parovi = [];
let trenutnaKategorija = "";
for (const red of pomeri(SIFROVANA_PITANJA, -1).split("\n")) {
    if (red.trim().startsWith("#")) {
        trenutnaKategorija = red.trim().slice(1).trim();
        continue;
    }
    const delovi = red.split("|");
    if (delovi.length === 2) {
        parovi.push({
            kategorija: trenutnaKategorija,
            pitanje: delovi[0].trim(),
            imposterPitanje: delovi[1].trim()
        });
    }
}

// Stanje igre
const igraci = JSON.parse(localStorage.getItem("igraci")) || [];
let islednik = -1;
let stranaIslednika;
let ucesnici = [];
let par;
let imposter;
let naRedu;
let odgovori = [];

function prikaziEkran(ekran) {
  for (const svaki of ekrani) {
    svaki.hidden = true;
  }
  ekran.hidden = false;
}

function sacuvaj() {
    localStorage.setItem("igraci", JSON.stringify(igraci));
}

function prikaziIgrace() {
  listaIgraca.innerHTML = "";
  const poredak = igraci.slice().sort(function (a, b) {
    return b.bodovi - a.bodovi;
  });
  for (const igrac of poredak) {
    const stavka = document.createElement("li");
    stavka.textContent = igrac.ime + " - " + igrac.bodovi;
    stavka.addEventListener("click", function () {
        if (confirm("Da li želite da uklonite sa spiska: " + igrac.ime + "?")) {
    
    igraci.splice(igraci.indexOf(igrac), 1);
            islednik = -1;
            sacuvaj();
            prikaziIgrace();
        }
    });
    const dugmeZamrzni = document.createElement("button");
    dugmeZamrzni.className = "malo-dugme";
    if (igrac.zamrznut) {
        dugmeZamrzni.textContent = "Odmrzni";
        stavka.style.opacity = 0.4;
    } else {
        dugmeZamrzni.textContent = "Zamrzni";
    }

    dugmeZamrzni.addEventListener("click", function (dogadjaj) {
        dogadjaj.stopPropagation();
        igrac.zamrznut = !igrac.zamrznut;
        sacuvaj();
        prikaziIgrace();
    });
    stavka.appendChild(dugmeZamrzni);
    listaIgraca.appendChild(stavka);
  }

  izborIslednika.innerHTML = "";
  const bezIslednika = document.createElement("option");
  bezIslednika.value = -1;
  bezIslednika.textContent = "Bez islednika";
  izborIslednika.appendChild(bezIslednika);
  for (let i = 0; i < igraci.length; i++) {
    if (igraci[i].zamrznut) {
        continue;
    }
    const opcija = document.createElement("option");
    opcija.value = i;
    opcija.textContent = igraci[i].ime;
    izborIslednika.appendChild(opcija);
  }
  if (islednik !== -1 && igraci[islednik].zamrznut) {
    islednik = -1;
  }
  izborIslednika.value = islednik;
}

function pozoviSledeceg() {
  if (naRedu === -1) {
    imeNaRedu.textContent = igraci[islednik].ime + " (islednik)";
  } else {
    imeNaRedu.textContent = igraci[ucesnici[naRedu]].ime;
  }
  prikaziEkran(ekranPredaje);
}

function prikaziTajnu() {
  tajnaPravo.textContent = par.pitanje;
  tajnaImposterovo.textContent = par.imposterPitanje;
  tajnaImposter.textContent = igraci[imposter].ime;
  if (stranaIslednika === "ekipa") {
    tajnaStrana.textContent = "Ekipu";
  } else {
    tajnaStrana.textContent = "Impostera";
  }
  prikaziEkran(ekranTajne);
}

function prikaziPitanje() {
  if (ucesnici[naRedu] === imposter) {
    tekstPitanja.textContent = par.imposterPitanje;
  } else {
    tekstPitanja.textContent = par.pitanje;
  }
  poljeOdgovor.value = "";
  prikaziEkran(ekranPitanja);
}

function prikaziOdgovore() {
  pravoPitanje.textContent = par.pitanje;
  listaOdgovora.innerHTML = "";
  for (let i = 0; i < ucesnici.length; i++) {
    const stavka = document.createElement("li");
    stavka.textContent = igraci[ucesnici[i]].ime + ": " + odgovori[i];
    listaOdgovora.appendChild(stavka);
  }
  if (islednik === -1) {
    uputstvo.textContent = "Razgovarajte, zatim pređite na glasanje.";
  } else {
    uputstvo.textContent = "Islednik postavlja pitanja i imenuje osumnjičenog.";
  }
  prikaziEkran(ekranOtkrivanja);
}

function prikaziGlasanje() {
  dugmadZaGlas.innerHTML = "";
  for (const i of ucesnici) {
    const dugme = document.createElement("button");
    dugme.textContent = igraci[i].ime;
    dugme.addEventListener("click", function () {
      prikaziRezultat(i);
    });
    dugmadZaGlas.appendChild(dugme);
  }
  prikaziEkran(ekranGlasanja);
}

function prikaziTabelu() {
  const poredak = igraci.slice().sort(function (a, b) {
    return b.bodovi - a.bodovi;
  });
  tabela.innerHTML = "";
  for (const igrac of poredak) {
    const red = document.createElement("li");
    red.textContent = igrac.ime + " — " + igrac.bodovi;
    tabela.appendChild(red);
  }
}

function prikaziRezultat(izglasan) {
  let pobednik;
  if (izglasan === imposter) {
    pobednik = "ekipa";
    ishod.textContent = "Ekipa je pobedila!";
    for (const i of ucesnici) {
      if (i !== imposter) {
        igraci[i].bodovi = igraci[i].bodovi + BODOVI_EKIPA;
      }
    }
  } else {
    pobednik = "imposter";
    ishod.textContent = "Imposter je pobedio!";
    igraci[imposter].bodovi = igraci[imposter].bodovi + BODOVI_IMPOSTER;
  }

  if (islednik === -1) {
    otkrivenaStrana.textContent = "";
  } else {
    if (stranaIslednika === "ekipa") {
      otkrivenaStrana.textContent = "Islednik je radio za ekipu.";
    } else {
      otkrivenaStrana.textContent = "Islednik je radio za impostera.";
    }
    if (stranaIslednika === pobednik) {
      igraci[islednik].bodovi = igraci[islednik].bodovi + BODOVI_ISLEDNIK;
    }
  }

  otkrivenImposter.textContent = igraci[imposter].ime + " je imposter.";
  pitanjeImpostera.textContent = "Pitanje impostera: " + par.imposterPitanje;
  sacuvaj();
  prikaziTabelu();
  prikaziEkran(ekranRezultata);
}

dugmeNovaIgra.addEventListener("click", function () {
  prikaziEkran(ekranIgraca);
});

dugmeNazad.addEventListener("click", function () {
  prikaziEkran(pocetniEkran);
});

dugmeDodaj.addEventListener("click", function () {
  const ime = poljeIme.value.trim();
  if (ime === "") {
    return;
  }
  igraci.push({ ime: ime, bodovi: 0 });
  sacuvaj();
  poljeIme.value = "";
  poljeIme.focus();
  prikaziIgrace();
});

izborIslednika.addEventListener("change", function () {
  islednik = Number(izborIslednika.value);
});

dugmePocni.addEventListener("click", function () {
  ucesnici = [];
  for (let i = 0; i < igraci.length; i++) {
    if (i !== islednik && !igraci[i].zamrznut) {
      ucesnici.push(i);
    }
  }
  if (ucesnici.length < 3) {
    alert("Potrebna su najmanje tri prisutna igrača, bez islednika.");
    return;
  }
  par = parovi[Math.floor(Math.random() * parovi.length)];
  imposter = ucesnici[Math.floor(Math.random() * ucesnici.length)];
  if (Math.random() < 0.5) {
    stranaIslednika = "ekipa";
  } else {
    stranaIslednika = "imposter";
  }
  odgovori = [];
  if (islednik === -1) {
    naRedu = 0;
  } else {
    naRedu = -1;
  }
  pozoviSledeceg();
});

dugmePrikazi.addEventListener("click", function () {
  if (naRedu === -1) {
    prikaziTajnu();
  } else {
    prikaziPitanje();
  }
});

dugmeTajnaDalje.addEventListener("click", function () {
  naRedu = 0;
  pozoviSledeceg();
});

dugmePredajDalje.addEventListener("click", function () {
  const odgovor = poljeOdgovor.value.trim();
  if (odgovor === "") {
    return;
  }
  odgovori.push(odgovor);
  naRedu = naRedu + 1;
  if (naRedu < ucesnici.length) {
    pozoviSledeceg();
  } else {
    prikaziOdgovore();
  }
});

dugmeNaGlasanje.addEventListener("click", function () {
  prikaziGlasanje();
});

dugmeNovaRunda.addEventListener("click", function () {
  prikaziEkran(ekranIgraca);
});

dugmePonistiBodove.addEventListener("click", function () {
    if (confirm("Da li želite da poništite sve bodove?")) {
        for (const igrac of igraci) {
            igrac.bodovi = 0;
        }
        sacuvaj();
        prikaziIgrace();
    }
});

// Početni prikaz
prikaziIgrace();