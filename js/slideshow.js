/*
  Formkant – Produkt-Diashow
  Kleines eigenes Skript: keine Cookies, kein Speicher im Browser, keine externen Dateien.
  - wechselt alle 5 Sekunden das Bild
  - pausiert, solange Mauszeiger oder Tastaturfokus auf der Diashow liegt
  - Pfeile links/rechts (und Pfeiltasten) wechseln das Bild manuell
  - Punkte unten zeigen die Anzahl der Bilder und springen direkt zu einem Bild
  Ohne JavaScript läuft stattdessen die reine CSS-Diashow aus style.css (ohne Pfeile).
*/
(function () {
  "use strict";

  var INTERVALL = 5000; // Millisekunden pro Bild

  var show = document.querySelector(".slideshow");
  if (!show) return;

  var bilder = show.querySelectorAll("img");
  if (bilder.length < 2) return;

  var zurueck = show.querySelector(".slideshow-prev");
  var weiter = show.querySelector(".slideshow-next");
  var bewegungReduziert = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var aktuell = 0;
  var timer = null;
  var pausiert = false;

  // JavaScript übernimmt: CSS-Animation aus, Pfeile ein
  show.classList.add("is-enhanced");
  if (zurueck) zurueck.hidden = false;
  if (weiter) weiter.hidden = false;

  // Punkte unten: einer pro Bild, zeigen an, dass es mehrere Bilder gibt
  var punkte = [];
  var punktLeiste = document.createElement("div");
  punktLeiste.className = "slideshow-dots";
  for (var p = 0; p < bilder.length; p++) {
    var punkt = document.createElement("button");
    punkt.type = "button";
    punkt.className = "slideshow-dot";
    punkt.setAttribute("aria-label", "Bild " + (p + 1) + " von " + bilder.length);
    punkt.addEventListener("click", (function (index) {
      return function () {
        zeige(index);
        starte();
      };
    })(p));
    punktLeiste.appendChild(punkt);
    punkte.push(punkt);
  }
  show.appendChild(punktLeiste);

  function zeige(index) {
    aktuell = (index + bilder.length) % bilder.length;
    for (var i = 0; i < bilder.length; i++) {
      var aktiv = i === aktuell;
      bilder[i].classList.toggle("is-active", aktiv);
      bilder[i].setAttribute("aria-hidden", aktiv ? "false" : "true");
      punkte[i].classList.toggle("is-active", aktiv);
      if (aktiv) {
        punkte[i].setAttribute("aria-current", "true");
      } else {
        punkte[i].removeAttribute("aria-current");
      }
    }
  }

  function starte() {
    stoppe();
    if (pausiert || bewegungReduziert) return;
    timer = window.setInterval(function () {
      zeige(aktuell + 1);
    }, INTERVALL);
  }

  function stoppe() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function pause() {
    pausiert = true;
    stoppe();
  }

  function fortsetzen() {
    pausiert = false;
    starte();
  }

  if (zurueck) {
    zurueck.addEventListener("click", function () {
      zeige(aktuell - 1);
      starte();
    });
  }

  if (weiter) {
    weiter.addEventListener("click", function () {
      zeige(aktuell + 1);
      starte();
    });
  }

  // Pause bei Mauszeiger über den Bildern
  show.addEventListener("mouseenter", pause);
  show.addEventListener("mouseleave", function () {
    // Nach einem Mausklick auf einen Pfeil trotzdem weiterlaufen;
    // nur wenn per Tastatur fokussiert wurde (:focus-visible), pausiert lassen
    if (!show.matches(":focus-visible") && !show.querySelector(":focus-visible")) fortsetzen();
  });

  // Pause bei Tastaturfokus
  show.addEventListener("focusin", pause);
  show.addEventListener("focusout", function (e) {
    if (!show.contains(e.relatedTarget) && !show.matches(":hover")) fortsetzen();
  });

  // Pfeiltasten, wenn die Diashow den Fokus hat
  show.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      zeige(aktuell - 1);
      e.preventDefault();
    } else if (e.key === "ArrowRight") {
      zeige(aktuell + 1);
      e.preventDefault();
    }
  });

  zeige(0);
  starte();
})();
