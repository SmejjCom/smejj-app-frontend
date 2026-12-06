// smejj.com — die erste Frage geht OHNE Konto (Betreiber-Freigabe 21.09.2026).
//
// ANLASS: Apple hat die App am 20.09.2026 nach Richtlinie 2.1 abgelehnt und
// ausdrücklich einen Zugang verlangt. Unsere Anmeldung ist passwortlos
// (Google, GitHub, Passkey, Magic-Link) — einem Prüfer lassen sich also gar
// keine Zugangsdaten geben. Bis hierher endete das Probier-Feld der Landeseite
// bei der Anmeldung: der Prüfer sah eine Werbeseite und eine Mauer.
//
// GEMESSEN vor dem Bau (21.09.2026, abgemeldeter Browser): POST an
// https://api.smejj.com/api/chat antwortet ohne Token mit 200 und einem
// echten Strom aus dem Hausmodell. Die Mauer stand also NUR im Frontend.
// Genau die nimmt dieses Modul weg — ohne neuen Anmeldeweg, ohne Passwort,
// ohne Serveränderung.
//
// EHRLICH BLEIBEN: Es gibt keine Attrappe. Die Antwort ist echt. Danach steht
// dort, was die Anmeldung wirklich bringt (Verlauf, Geräte-Abgleich, Dateien)
// — nicht, dass die Frage sonst nicht ginge.
//
// FAIL-SAFE: Jeder Fehler (Netz, Zeitgrenze, unerwartete Antwort) führt auf
// den alten Weg zurück — zur kostenlosen Anmeldung mit der Frage im Gepäck.
// Ein Besucher landet nie in einer Sackgasse.
(function () {
  var API = "https://api.smejj.com/api/chat";
  var ZEITGRENZE_MS = 90000;
  // Lern-Kreislauf 08.11.2026: Widerspruch dieses Geraets (Einstellungen -> Datenschutz) reist mit der Gast-Frage.
  function mitLernWiderspruch(koerper) {
    try { if (localStorage.getItem("smejj.lernen.v1") === "aus") koerper.preferences = { lernen: false }; } catch (e) { /* Speicher gesperrt */ }
    return koerper;
  }
  // Geraetetest 22.09.2026 (echtes iPhone, WLAN): "Einen Moment …" stand ueber
  // drei Minuten, ohne Antwort und ohne Rueckfall — der Server antwortete per
  // curl in 6 s, ueber 5G kam die Antwort in 6 s. Zwei Luecken: (1) waehrend der
  // Wartezeit gab es keinen Hinweis und keinen Ausweg, (2) die Zeitgrenze haengt
  // an setTimeout, und iOS haelt Timer an, sobald die App in den Hintergrund
  // geht (Spiegelung, Sperrbildschirm) — die Uhr blieb stehen, die Karte auch.
  // Jetzt: nach HINWEIS_MS ein Satz mit dem Ausweg zur Anmeldung, und eine Wache
  // an der Uhrzeit (nicht am Timer), die beim Sichtbarwerden nachrechnet.
  var HINWEIS_MS = 15000;
  // Gastprobe 06.11.2026 (live): smejj 1 brauchte bis zum ersten Wort 10–40 s und schrieb dann
  // langsam weiter. Die 45-s-Grenze brach auch LAUFENDE Antworten ab und schickte den Gast zur
  // Anmeldung — die Frage blieb unbeantwortet. Jetzt: ZEITGRENZE_MS gilt nur bis zum ersten
  // Wort (90 s, der Hinweis mit Ausweg kommt weiter nach 15 s); danach bricht nur eine Stille
  // von STILLE_MS ab, und schon angekommener Text bleibt stehen.
  var STILLE_MS = 60000;

  function T(text) {
    var f = window.smejjWillkommenT;
    return typeof f === "function" ? f(text) : text;
  }

  // Der bezahlte Bildweg setzt eine Sitzung voraus (bildExternRoutes.js).
  // Ein Gastauftrag darf deshalb nicht beim reinen Textmodell landen.
  function istBildAuftrag(frage) {
    var text = String(frage || "").trim();
    if (!text || /\b(unterschied|was ist|wie geht|bedeutung|erkläre|erklare|definition|what is|explain)\b/i.test(text)) return false;
    if (/\b(video(s)?|film(e|s)?|animation(en)?|clip(s)?|mp4|movie(s)?)\b/i.test(text)) return false;
    var motiv = /\b(bild(er|es)?|foto(s)?|grafik(en)?|illustration(en)?|zeichnung(en)?|logo(s)?|skizze(n)?|gem(ae|ä)lde|image(s)?|picture(s)?|photo(s)?|drawing(s)?|sketch(es)?)\b/i;
    var verb = /\b(zeichne|zeichnen|male|malen|erstelle|erstellen|erstell|generiere|generieren|erzeuge|erzeugen|mach|mache|machen|draw|paint|generate|create|make)\b/i;
    return motiv.test(text) && verb.test(text);
  }

  async function formatiereAntwort(text) {
    try {
      // Derselbe sichere Renderer wie im angemeldeten Chat. Erst nach Ende
      // des Streams auszeichnen: weitere Textstuecke wuerden Links loeschen.
      var renderer = await import("./chat-markdown.js?v=2026120302");
      renderer.renderChatMarkdown(text);
    } catch (fehler) { /* bei Ladefehlern bleibt die vollstaendige Textantwort */ }
  }

  function stil() {
    if (document.getElementById("gastFrageStil")) return;
    var s = document.createElement("style");
    s.id = "gastFrageStil";
    s.textContent = ".gast-antwort{max-width:760px;margin:14px auto 0;text-align:left;border:1px solid rgba(255,255,255,.14);"
      + "border-radius:14px;padding:14px 16px;background:rgba(255,255,255,.04);line-height:1.5}"
      + ".gast-frage-zeile{opacity:.6;font-size:14px;margin:0 0 8px}"
      + ".gast-text{white-space:pre-wrap;margin:0}"
      + ".gast-fuss{margin:12px 0 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:14px;opacity:.85}"
      + ".gast-verlauf .gast-antwort{opacity:.85}";
    document.head.appendChild(s);
  }

  // v1160 (Inhaber-Freigabe G, 03.12.2026): sichtbarer Verlauf DIESES Besuchs. Eine fertig beantwortete Karte wird
  // nicht mehr geloescht, sondern wandert (ohne Kennungen, ohne Fusszeile, ohne Live-Region) in #gastVerlauf direkt
  // unter dem Feld; die neue Karte folgt darunter. Nur im Arbeitsspeicher der Seite – nichts wird gespeichert.
  var VERLAUF_KARTEN_MAX = 10;
  function inVerlauf(form, alt) {
    var liste = document.getElementById("gastVerlauf");
    if (!liste) {
      liste = document.createElement("div");
      liste.id = "gastVerlauf";
      liste.className = "gast-verlauf";
      liste.setAttribute("role", "region");
      liste.setAttribute("aria-label", T("Verlauf dieses Besuchs"));
      form.parentNode.insertBefore(liste, form.nextSibling);
    }
    ["gastFuss", "gastHinweis"].forEach(function (id) { var el = alt.querySelector("#" + id); if (el) el.remove(); });
    alt.removeAttribute("id");
    alt.removeAttribute("aria-live");
    alt.removeAttribute("data-fertig");
    Array.prototype.forEach.call(alt.querySelectorAll("[id]"), function (el) { el.removeAttribute("id"); });
    Array.prototype.forEach.call(alt.querySelectorAll("[role=alert]"), function (el) { el.removeAttribute("role"); });
    liste.appendChild(alt);
    while (liste.children.length > VERLAUF_KARTEN_MAX) liste.removeChild(liste.firstChild);
    return liste;
  }
  function kasten(form, frage) {
    stil();
    var alt = document.getElementById("gastAntwort");
    var liste = null;
    if (alt && alt.getAttribute("data-fertig") === "1") liste = inVerlauf(form, alt);
    else if (alt) alt.remove();
    if (!liste) liste = document.getElementById("gastVerlauf");
    var box = document.createElement("div");
    box.className = "gast-antwort";
    box.id = "gastAntwort";
    box.setAttribute("aria-live", "polite");
    var kopf = document.createElement("p");
    kopf.className = "gast-frage-zeile";
    kopf.textContent = frage;
    var text = document.createElement("div");
    text.className = "gast-text";
    text.id = "gastText";
    text.textContent = T("Einen Moment …");
    box.appendChild(kopf);
    box.appendChild(text);
    var nach = liste || form;
    nach.parentNode.insertBefore(box, nach.nextSibling);
    return text;
  }

  function fuss(box) {
    if (document.getElementById("gastFuss")) return;
    var p = document.createElement("p");
    p.className = "gast-fuss";
    p.id = "gastFuss";
    var satz = document.createElement("span");
    satz.textContent = T("Weiterfragen geht sofort. Mit einem kostenlosen Konto bleibt dein Verlauf erhalten und ist auf allen Geräten da.");
    var knopf = document.createElement("a");
    knopf.className = "knopf weiss";
    knopf.href = "/auth/register/";
    knopf.textContent = T("Kostenlos anmelden");
    p.appendChild(satz);
    p.appendChild(knopf);
    box.appendChild(p);
  }

  // Der Strom kommt als SSE-Zeilen ("data: {…}"). Ein Stück kann mitten in
  // einer Zeile enden — darum wird der Rest gepuffert und nie geraten.
  function lies(stueck, puffer, schreibe, ende) {
    var daten = puffer + stueck;
    var zeilen = daten.split("\n");
    var rest = zeilen.pop();
    for (var i = 0; i < zeilen.length; i += 1) {
      var z = zeilen[i].trim();
      if (!z.indexOf("data:")) {
        var roh = z.slice(5).trim();
        if (roh === "[DONE]") { if (ende) ende(); continue; }
        try {
          var stueckchen = JSON.parse(roh);
          if (stueckchen && stueckchen.model) letztesModell = String(stueckchen.model);
          var inhalt = stueckchen && stueckchen.choices && stueckchen.choices[0]
            && stueckchen.choices[0].delta && stueckchen.choices[0].delta.content;
          if (inhalt) schreibe(inhalt);
        } catch (fehler) { /* unvollstaendiges JSON: weiterlesen */ }
      }
    }
    return rest;
  }

  // Nach dem Absenden aufraeumen — beides am Geraet gemessen (21.09.2026):
  //  * Die alte Frage blieb im Feld stehen. Die Fusszeile sagt „Weiterfragen
  //    geht sofort", man musste aber erst von Hand loeschen.
  //  * Am iPhone blieb die Tastatur offen und verdeckte die untere Haelfte der
  //    Antwortkarte samt „Sign up free". Auf Zeigegeraeten mit grobem Zeiger
  //    (Touch) gibt das Feld darum den Fokus ab; am Schreibtisch bleibt er,
  //    weil dort nichts verdeckt wird und Weitertippen bequemer ist.
  // Nach HINWEIS_MS ohne erstes Wort: sagen, dass es laenger dauert, und den
  // Ausweg zeigen — die Anmeldung nimmt die Frage mit (sessionStorage, siehe
  // willkommen-fokus.js). Nur einmal, nur solange nichts angekommen ist.
  function zeigeHinweis(text) {
    if (!text || document.getElementById("gastHinweis")) return;
    var p = document.createElement("p");
    p.className = "gast-fuss";
    p.id = "gastHinweis";
    var satz = document.createElement("span");
    satz.textContent = T("Das dauert gerade länger als gewohnt. Du kannst weiter warten oder dich kostenlos anmelden — die Frage nimmst du mit.");
    var knopf = document.createElement("a");
    knopf.className = "knopf weiss";
    knopf.href = "/auth/register/";
    knopf.textContent = T("Kostenlos anmelden");
    p.appendChild(satz);
    p.appendChild(knopf);
    text.parentNode.appendChild(p);
  }

  // 14.11.2026 (Inhaber-Freigabe): nachts trainiert smejj 1.1, dann antwortet smejj 1.0 – leise Zeile unter der Antwort.
  var letztesModell = "";
  var NACHT_TEXT = {
    de: "Hinweis: smejj 1.1 lernt gerade (nächtliches Trainingsfenster). Diese Antwort kam von smejj 1.0.",
    en: "Note: smejj 1.1 is training right now (nightly window). This answer came from smejj 1.0.",
    tr: "Not: smejj 1.1 şu anda eğitiliyor (gece eğitim penceresi). Bu yanıt smejj 1.0'dan geldi."
  };
  // v1160 (Freigabe G): das antwortende Modell zeigen – NUR wenn der Strom selbst es nennt. Jedes Stueck des Hausmodells
  // traegt "model" (live gemessen 03.12.2026: "smejj-11-basis"); unbekannte oder fehlende Kennungen (Cache, Datenblock,
  // anderer Weg) zeigen nichts – geraten wird nie. Der Antwortkopf x-smejj-model-id ist per CORS nicht lesbar.
  var MODELL_NAMEN = { "smejj-11-basis": "smejj 1.1", "smejj-1-basis": "smejj 1.0" };
  var MODELL_TEXT = { de: "Antwort von ", en: "Answer from ", tr: "Yanıtlayan: " };
  function modellZeile(text) {
    var name = MODELL_NAMEN[letztesModell];
    if (!name || !text || !text.parentNode || text.parentNode.querySelector(".gast-modell, .gast-nacht")) return;
    var p = document.createElement("p");
    p.className = "gast-fuss gast-modell";
    var sprache = String(document.documentElement.lang || "de").slice(0, 2).toLowerCase();
    p.textContent = (MODELL_TEXT[sprache] || MODELL_TEXT.en) + name;
    text.parentNode.insertBefore(p, text.nextSibling);
  }
  function nachtHinweis(text) {
    if (letztesModell !== "smejj-1-basis" || !text || !text.parentNode || document.getElementById("gastNachtHinweis")) return;
    var p = document.createElement("p");
    p.className = "gast-fuss gast-nacht";
    p.id = "gastNachtHinweis";
    p.setAttribute("role", "note");
    var sprache = String(document.documentElement.lang || "de").slice(0, 2).toLowerCase();
    p.textContent = NACHT_TEXT[sprache] || NACHT_TEXT.en;
    text.parentNode.insertBefore(p, text.nextSibling);
  }

  function feldAufraeumen() {
    var feld = document.getElementById("probierFeld");
    if (!feld) return;
    feld.value = "";
    try {
      if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) feld.blur();
      else feld.focus();
    } catch (fehler) { /* ohne matchMedia bleibt es, wie es ist */ }
  }

  // Bereits live vorhandener Handy-Fix: die Antwort bleibt ueber der Tastatur.
  function antwortInBlick(text) {
    var box = text && text.parentNode;
    if (!box || document.getElementById("gastAntwort") !== box) return;
    var viewport = window.visualViewport;
    var oben = viewport ? viewport.offsetTop : 0;
    var unten = oben + (viewport ? viewport.height : window.innerHeight);
    var rect = text.getBoundingClientRect();
    if (rect.top < oben || rect.bottom > unten) {
      try { text.scrollIntoView({ block: "nearest", behavior: "auto" }); } catch (fehler) { /* alter Browser */ }
    }
  }

  // Pruefung 17.11.2026 (F5): offline nicht zur Anmeldung schicken – die haengt
  // genauso am Netz. Klarer Satz in der Karte, die Frage kommt zurueck ins Feld.
  var OFFLINE_TEXT = {
    de: "Keine Internetverbindung. Bitte prüfe deine Verbindung und sende die Frage dann noch einmal.",
    en: "No internet connection. Please check your connection and send your question again.",
    tr: "İnternet bağlantısı yok. Lütfen bağlantını kontrol et ve sorunu yeniden gönder."
  };
  function offlineMelden(text, frage) {
    if (!(navigator.onLine === false) || !text) return false;
    var sprache = String(document.documentElement.lang || "de").slice(0, 2).toLowerCase();
    text.textContent = OFFLINE_TEXT[sprache] || OFFLINE_TEXT.en;
    text.setAttribute("role", "alert");
    var alterHinweis = document.getElementById("gastHinweis");
    if (alterHinweis) alterHinweis.remove();
    var feld = document.getElementById("probierFeld");
    if (feld && !feld.value.trim()) { feld.value = frage; feld.dispatchEvent(new Event("input", { bubbles: true })); }
    return true;
  }

  // Stufe 2 / R2 (23.11.2026): Serverfehler (5xx) oder Verbindungsabbruch bei bestehender
  // Verbindung sprangen kommentarlos zu „Konto erstellen“. Jetzt ein Satz in der Karte, die
  // Frage kommt zurueck ins Feld, darunter die gewohnte Fusszeile. 4xx (Anmeldung noetig,
  // Kontingent) und die eigene Zeitgrenze fuehren weiter zur Anmeldung.
  var STOERUNG_TEXT = {
    de: "Die Antwort hat gerade nicht geklappt. Deine Frage steht wieder im Feld – bitte sende sie noch einmal.",
    en: "The answer didn't come through just now. Your question is back in the field – please send it again.",
    tr: "Yanıt şu anda gelmedi. Sorun yeniden alanda – lütfen tekrar gönder."
  };
  function istStoerung(fehler) {
    if (!fehler) return false;
    if (typeof fehler.status === "number") return fehler.status >= 500;
    return fehler.name !== "AbortError" && fehler.leer !== true;
  }
  function stoerungMelden(text, frage) {
    if (!text) return false;
    var sprache = String(document.documentElement.lang || "de").slice(0, 2).toLowerCase();
    text.textContent = STOERUNG_TEXT[sprache] || STOERUNG_TEXT.en;
    text.setAttribute("role", "alert");
    var alterHinweis = document.getElementById("gastHinweis");
    if (alterHinweis) alterHinweis.remove();
    var feld = document.getElementById("probierFeld");
    if (feld && !feld.value.trim()) { feld.value = frage; feld.dispatchEvent(new Event("input", { bubbles: true })); }
    fuss(text.parentNode);
    return true;
  }

  // Pruefung 17.11.2026 (F3): Doppelklick auf Senden – der zweite Klick traf das
  // schon geleerte Feld und schickte den Gast zur Anmeldung, die Antwort ging
  // verloren. Solange eine Gast-Anfrage laeuft, ist die Form aria-busy und
  // jede weitere Anfrage wird ignoriert (willkommen-fokus.js prueft dasselbe).
  var laeuft = false;
  // Stufe 6 (23.11.2026, Befund F1): Die Karte verspricht „Weiterfragen geht sofort“, geschickt wurde aber nur die
  // aktuelle Frage („Und das Doppelte davon?“ → „Bezugswert fehlt“). Jetzt reist der Verlauf DIESES Seitenbesuchs mit –
  // nur im Arbeitsspeicher (nichts Neues gespeichert), nur fertige Antworten (abgebrochene/fehlgeschlagene nie),
  // begrenzt auf die letzten VERLAUF_MAX Nachrichten und Zeichen je Nachricht/gesamt (keine aufgeblaehten Anfragen).
  var VERLAUF_MAX = 6, VERLAUF_ZEICHEN_JE = 1500, VERLAUF_ZEICHEN_GESAMT = 6000;
  var verlauf = [];
  function verlaufKuerze(t) {
    var z = Array.from(String(t == null ? "" : t).trim());
    return z.length <= VERLAUF_ZEICHEN_JE ? z.join("") : z.slice(0, VERLAUF_ZEICHEN_JE).join("") + " …";
  }
  // liste: abwechselnd user/assistant (immer ganze Paare). Neueste Paare zuerst gewaehlt, Reihenfolge bleibt.
  function verlaufBauen(liste, frage) {
    var aus = [], summe = 0;
    for (var i = liste.length - 2; i >= 0 && aus.length + 2 <= VERLAUF_MAX; i -= 2) {
      var f = verlaufKuerze(liste[i].content), a = verlaufKuerze(liste[i + 1].content);
      var laenge = Array.from(f).length + Array.from(a).length;
      if (!f || !a || summe + laenge > VERLAUF_ZEICHEN_GESAMT) break;
      summe += laenge;
      aus.unshift({ role: "user", content: f }, { role: "assistant", content: a });
    }
    return aus.concat([{ role: "user", content: frage }]);
  }
  function verlaufMerken(frage, antwort) {
    verlauf.push({ role: "user", content: verlaufKuerze(frage) }, { role: "assistant", content: verlaufKuerze(antwort) });
    if (verlauf.length > VERLAUF_MAX) verlauf = verlauf.slice(verlauf.length - VERLAUF_MAX);
  }
  function beschaeftigt(el, an) {
    try { if (an) el.setAttribute("aria-busy", "true"); else el.removeAttribute("aria-busy"); } catch (fehler) { /* ohne Attribut sperrt laeuft trotzdem */ }
  }
  window.smejjGastFrage = async function (frage, form) {
    var ziel = form || document.getElementById("probierForm");
    if (!ziel || !frage || laeuft) return false;
    laeuft = true;
    beschaeftigt(ziel, true);
    try { return await frageStellen(frage, ziel); } finally { laeuft = false; beschaeftigt(ziel, false); }
  };

  async function frageStellen(frage, ziel) {
    var text = kasten(ziel, frage);
    feldAufraeumen();
    antwortInBlick(text);
    setTimeout(function () { antwortInBlick(text); }, 350);
    if (window.visualViewport) window.visualViewport.addEventListener("resize", function () { antwortInBlick(text); }, { once: true });
    if (istBildAuftrag(frage)) {
      // Derselbe Uebergabeschluessel wie willkommen-fokus.js / app.js.
      try { sessionStorage.setItem("smejj.probierFrage.v1", frage); } catch (fehler) { /* Text bleibt in der Karte sichtbar */ }
      text.textContent = T("Zum Erstellen eines Bildes melde dich bitte kostenlos an. Deine Bildbeschreibung bleibt erhalten und wird nach der Anmeldung ins Schreibfeld übernommen.");
      text.parentNode.setAttribute("data-fertig", "1"); // bleibt im sichtbaren Verlauf (nicht im an den Server geschickten)
      fuss(text.parentNode);
      antwortInBlick(text);
      return true;
    }
    var antwort = "";
    var regulaerZuEnde = false;
    letztesModell = "";
    var steuerung = new AbortController();
    var start = Date.now();
    var uhr = setTimeout(function () { steuerung.abort(); }, ZEITGRENZE_MS);
    var hinweis = setTimeout(function () { if (!antwort) zeigeHinweis(text); }, HINWEIS_MS);
    var stille = null;
    var zuletzt = start;
    var wache = function () {
      if (document.visibilityState !== "visible") return;
      var alter = Date.now() - start;
      if (!antwort && alter >= ZEITGRENZE_MS) steuerung.abort();
      else if (antwort && Date.now() - zuletzt >= STILLE_MS) steuerung.abort();
      else if (alter >= HINWEIS_MS && !antwort) zeigeHinweis(text);
    };
    document.addEventListener("visibilitychange", wache);
    try {
      var res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: steuerung.signal,
        cache: "no-store",
        body: JSON.stringify(mitLernWiderspruch({ model: "smejj-1", stream: true, messages: verlaufBauen(verlauf, frage) }))
      });
      if (!res.ok || !res.body) { var ohneStrom = new Error("kein Strom"); ohneStrom.status = res.ok ? 0 : Number(res.status) || 0; throw ohneStrom; }
      var leser = res.body.getReader();
      var decoder = new TextDecoder();
      var puffer = "";
      for (;;) {
        var stueck = await leser.read();
        if (stueck.done) break;
        puffer = lies(decoder.decode(stueck.value, { stream: true }), puffer, function (teil) {
          var erstesStueck = !antwort;
          if (erstesStueck) clearTimeout(uhr);
          zuletzt = Date.now();
          clearTimeout(stille);
          stille = setTimeout(function () { steuerung.abort(); }, STILLE_MS);
          antwort += teil;
          text.textContent = antwort;
          if (erstesStueck) antwortInBlick(text);
          // v1160 (G): jede Karte mit sichtbarem Antworttext – fertig oder abgerissen – bleibt im sichtbaren Verlauf.
          // An den Server (verlaufMerken) gehen weiter nur Antworten mit [DONE].
          if (erstesStueck && text.parentNode) text.parentNode.setAttribute("data-fertig", "1");
        }, function () { regulaerZuEnde = true; });
      }
      clearTimeout(uhr); clearTimeout(stille); clearTimeout(hinweis); document.removeEventListener("visibilitychange", wache);
      if (!antwort.trim()) { var leer = new Error("leere Antwort"); leer.leer = true; throw leer; }
      if (regulaerZuEnde) verlaufMerken(frage, antwort); // nur mit [DONE]: Abriss mitten im Strom zaehlt nicht
      await formatiereAntwort(text);
      try { nachtHinweis(text); modellZeile(text); } catch (fehler) { /* Hinweis ist Zugabe */ }
      var karte = document.getElementById("gastAntwort");
      var alterHinweis = document.getElementById("gastHinweis");
      if (alterHinweis) alterHinweis.remove();
      fuss(karte);
      // Die Karte waechst beim Schreiben; am Ende einmal in den Blick holen,
      // damit auch der Knopf darunter sichtbar ist.
      try { karte.scrollIntoView({ block: "nearest" }); } catch (fehler) { /* aelterer Browser */ }
      return true;
    } catch (fehler) {
      clearTimeout(uhr); clearTimeout(stille); clearTimeout(hinweis); document.removeEventListener("visibilitychange", wache);
      // Schon angekommener Text bleibt stehen — samt Fusszeile mit dem Weg zur Anmeldung.
      if (antwort.trim()) {
        try { await formatiereAntwort(text); } catch (f) { /* Text bleibt roh sichtbar */ }
        var teilHinweis = document.getElementById("gastHinweis");
        if (teilHinweis) teilHinweis.remove();
        fuss(document.getElementById("gastAntwort"));
        return true;
      }
      if (offlineMelden(text, frage) || (istStoerung(fehler) && stoerungMelden(text, frage))) return false;
      // Sonst (4xx, Zeitgrenze) der alte Weg — mit der Frage im Gepaeck.
      location.href = "/auth/register/";
      return false;
    }
  }

  // Teilen-Ziel fuer Gaeste (Inhaber-Freigabe 16.11.2026 „Gäste-Lücke auch beheben, Freigabe“).
  // Das fruehe Tor in index.html reicht nur teilen/title/text/url hierher weiter.
  // Der Inhalt fuellt das Probier-Feld vor — nur als Feldwert, nie automatisch
  // senden —, die Adresse wird sofort geputzt, und die Anmeldung nimmt ihn mit
  // (derselbe Uebergabeschluessel wie willkommen-fokus.js / app.js).
  var TEILEN_MAX = 4000;
  var TEILEN_SCHLUESSEL = "smejj.probierFrage.v1";
  function teilenBereinige(wert) {
    return String(wert == null ? "" : wert)
      .replace(/\r\n?/g, "\n")
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u2028\u2029\uFEFF]/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }
  function teilenText(params) {
    var t = teilenBereinige(params.get("title"));
    var x = teilenBereinige(params.get("text"));
    var u = teilenBereinige(params.get("url"));
    var teile = [];
    var mitTitel = Boolean(t && x.indexOf(t) < 0 && t !== u);
    if (mitTitel) teile.push(t);
    if (x && x === u) x = "";
    if (x) teile.push(x);
    if (u && x.indexOf(u) < 0 && !(mitTitel && t.indexOf(u) >= 0)) teile.push(u);
    var zeichen = Array.from(teile.join("\n"));
    return zeichen.length <= TEILEN_MAX ? zeichen.join("") : zeichen.slice(0, TEILEN_MAX).join("").replace(/\s+$/, "");
  }
  function teilenUebernehmen() {
    var params = new URLSearchParams(location.search);
    var istTeilen = params.get("teilen") === "1" || ["title", "text", "url"].some(function (n) { return (params.get(n) || "").trim() !== ""; });
    if (!istTeilen) return;
    var inhalt = teilenText(params);
    ["teilen", "title", "text", "url"].forEach(function (n) { params.delete(n); });
    var rest = params.toString();
    // Sofort putzen: ein Neuladen darf den Inhalt nicht erneut einsetzen.
    try { history.replaceState(history.state, "", location.pathname + (rest ? "?" + rest : "") + location.hash); } catch (fehler) { /* egal */ }
    var feld = document.getElementById("probierFeld");
    if (!inhalt || !feld || feld.value.trim()) return;
    feld.value = inhalt;
    feld.dispatchEvent(new Event("input", { bubbles: true }));
    try { sessionStorage.setItem(TEILEN_SCHLUESSEL, inhalt); } catch (fehler) { /* Feld bleibt gefuellt */ }
    feld.addEventListener("input", function () {
      try {
        if (feld.value.trim()) sessionStorage.setItem(TEILEN_SCHLUESSEL, feld.value.trim());
        else sessionStorage.removeItem(TEILEN_SCHLUESSEL);
      } catch (fehler) { /* Speicher gesperrt */ }
    });
    try {
      if (!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches)) feld.focus({ preventScroll: true });
    } catch (fehler) { /* ohne Fokus */ }
  }
  try { teilenUebernehmen(); } catch (fehler) { /* Teilen ist Zugabe, die Seite laeuft weiter */ }
})();
