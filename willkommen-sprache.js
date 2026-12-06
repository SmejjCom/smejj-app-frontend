// smejj.com — die Landeseite in der Sprache des Besuchers (Nutzerreise USA,
// 2026-08-23). Quelle bleibt Deutsch im HTML; wer mit einem nicht-deutschen
// Browser kommt (oder in der App Englisch gewählt hat), bekommt dieselbe Seite
// auf Englisch — kein zweites HTML, kein Layout-Unterschied, keine Abhängigkeit.
//
// Wie: jeder Textknoten und jedes Beschriftungs-Attribut, dessen Wortlaut im
// Wörterbuch steht, wird ersetzt. Unbekannte Texte bleiben deutsch (fail-safe,
// dasselbe Prinzip wie t() in i18n/ui.js). Läuft VOR willkommen-fokus.js
// (beide defer, Reihenfolge im HTML) und reicht ihm `window.smejjWillkommenT`.
(function () {
  var EN = {
    "Funktionen": "Features",
    "Für Programmierer": "For developers",
    "Preise": "Pricing",
    "Herunterladen": "Download",
    "Hilfe": "Help",
    "AGB": "Terms",
    "Widerruf": "Right of withdrawal",
    "Anmelden": "Sign in",
    "Kostenlos starten": "Start for free",
    "Deine Daten bleiben bei dir": "Your data stays with you",
    "Frag alles.": "Ask anything.",
    "Kostenlos.": "Free.",
    "Schreiben, recherchieren, Bilder und Videos erstellen, programmieren — in einem Fenster. Ohne Kreditkarte, ohne Testphase.": "Write, research, create images and videos, code — in one window. No credit card, no trial period.",
    "Preise ansehen": "See pricing",
    "Nachdenken": "Think",
    "Diktieren": "Dictate",
    "Bilder und Dateien hinzufügen": "Add images and files",
    "Fotos": "Photos",
    "Kamera": "Camera",
    "Dateien": "Files",
    "Deine Anhänge bleiben auf diesem Gerät. Zum Senden bitte": "Your attachments stay on this device. To send them, please",
    "kostenlos anmelden": "sign up for free",
    ". Deine Frage und Anhänge werden übernommen.": ". Your question and attachments will be carried over.",
    "Verlauf dieses Besuchs": "History of this visit",
    "In der Aufbauphase haben alle Pläne dieselben Funktionen und dieselben Grenzen.": "During the build-up phase, all plans have the same features and the same limits.",
    "Bilder und Foto-Videos mit kostenlosem Konto": "Images and photo videos with a free account",
    "Gleiche Funktionen und Grenzen wie Frei": "Same features and limits as Free",
    "Unterstützt Betrieb und Ausbau von smejj": "Supports running and expanding smejj",
    "Grenzen in allen Plänen: Chat bis 20 Nachrichten pro Minute · Websuche bis 20 Suchen pro Minute · Dateien bis 25 MB je Datei, Projekte bis 50 Dateien · Diktat bis 30 Aufnahmen auf einmal, danach 240 pro Stunde · Bilder bis 10 auf einmal, danach 20 pro Stunde · Foto-Videos eins nach dem anderen. Ohne Konto: Chat zum Ausprobieren; Bilder, Anhänge und gespeicherter Verlauf mit kostenlosem Konto.": "Limits in all plans: chat up to 20 messages per minute · web search up to 20 searches per minute · files up to 25 MB each, projects up to 50 files · dictation up to 30 recordings at once, then 240 per hour · images up to 10 at once, then 20 per hour · photo videos one after another. Without an account: chat to try it out; images, attachments and saved history with a free account.",
    "Bilder gehen in jedem Plan mit kostenlosem Konto – bis 10 auf einmal, danach 20 pro Stunde.": "Images work in every plan with a free account – up to 10 at once, then 20 per hour.",
    "Kurze Foto-Videos gibt es in jedem Plan – eins nach dem anderen, je nach Auslastung.": "Short photo videos are available in every plan – one after another, depending on load.",
    "Zum Erstellen eines Bildes melde dich bitte kostenlos an. Deine Bildbeschreibung bleibt erhalten und wird nach der Anmeldung ins Schreibfeld übernommen.": "To create an image, please sign up for free. Your image description is kept and placed in the input field after you sign in.",
    "Monatlich kündbar, kein Kleingedrucktes. Abgeschlossen und verwaltet wird nach der kostenlosen Anmeldung unter „Mein Plan“.": "Cancel monthly, no small print. You subscribe and manage it after the free sign-up under “My plan”.",
    "Safari öffnen → Teilen-Symbol unten → „Zum Home-Bildschirm“.": "Open Safari → Share icon at the bottom → “Add to Home Screen”.",
    "Chrome öffnen → Menü oben rechts → „App installieren“.": "Open Chrome → menu top right → “Install app”.",
    "Chrome oder Edge → Symbol rechts in der Adresszeile → „Installieren“.": "Chrome or Edge → icon on the right of the address bar → “Install”.",
    "Probier es hier — die erste Frage geht sofort, ganz ohne Konto.": "Try it here — your first question runs right away, no account needed.",
    "Einen Moment …": "One moment …",
    "Das dauert gerade länger als gewohnt. Du kannst weiter warten oder dich kostenlos anmelden — die Frage nimmst du mit.": "This is taking longer than usual. You can keep waiting or sign up for free — your question comes with you.",
    "Weiterfragen geht sofort. Mit einem kostenlosen Konto bleibt dein Verlauf erhalten und ist auf allen Geräten da.": "Keep asking right away. With a free account your history is kept and is there on all your devices.",
    "Kostenlos anmelden": "Sign up free",
    "Was smejj kann": "What smejj can do",
    "Fragen & Schreiben": "Ask & write",
    "Antworten in ganzen Sätzen, Texte, Zusammenfassungen.": "Answers in full sentences, texts, summaries.",
    "Bilder & Videos": "Images & videos",
    "Aus einer Beschreibung — Video mit Erzählstimme.": "From a description — video with narration.",
    "Programmieren": "Coding",
    "Code schreiben, Fehler suchen, Tests laufen lassen.": "Write code, find bugs, run tests.",
    "Für dich klicken": "Clicks for you",
    "smejj bedient eine Webseite, du siehst zu.": "smejj operates a website while you watch.",
    "Warum smejj": "Why smejj",
    "Verschlüsselt, in deinem eigenen Bereich. Kein Training mit deinen Texten.": "Encrypted, in your own space. No training on your texts.",
    "Kostenlos heißt kostenlos": "Free means free",
    "Keine Funktion gesperrt. Nur die Menge ist begrenzt.": "No feature is locked. Only the quantity is limited.",
    "Fragt nach statt zu raten": "Asks instead of guessing",
    "Wenn smejj dich akustisch nicht versteht, fragt es — statt eine erfundene Frage zu beantworten.": "If smejj can't hear you clearly, it asks — instead of answering a made-up question.",
    "Worum geht es dir hauptsächlich?": "What do you mainly want to do?",
    "Alles bleibt in jedem Plan möglich.": "Everything stays possible in every plan.",
    "Von allem etwas": "A bit of everything",
    "Bilder": "Images",
    "Videos": "Videos",
    "Chat, Websuche, Dateien und Sprache sind in jedem Plan unbegrenzt.": "Chat, web search, files and voice are unlimited in every plan.",
    "Bilder gehen in jedem Plan — ein Bild dauert rund 12 Sekunden. Für viele Bilder im Monat passt smejj Plus.": "Images work in every plan — one image takes about 12 seconds. For many images a month, smejj Plus fits.",
    "Kurze Videos mit Erzählstimme gibt es in jedem Plan. Für regelmäßige Videos passt smejj Plus oder Pro.": "Short videos with narration are in every plan. For regular videos, smejj Plus or Pro fits.",
    "Frei": "Free",
    "/ Monat": "/ month",
    "Chat, Websuche, Dateien, Sprache": "Chat, web search, files, voice",
    "Alle Funktionen — auch Bild und Video": "All features — including image and video",
    "Keine Kreditkarte nötig": "No credit card needed",
    "smejj Plus · beliebteste Wahl": "smejj Plus · most popular",
    "Alles aus Frei sowie:": "Everything in Free, plus:",
    "1 000 Nachrichten im Monat": "1,000 messages a month",
    "100 Bilder und 10 Foto-Videos im Monat": "100 images and 10 photo videos a month",
    "Plus nehmen": "Choose Plus",
    "Alles aus Plus sowie:": "Everything in Plus, plus:",
    "5 000 Nachrichten, 400 Bilder und 40 Foto-Videos im Monat": "5,000 messages, 400 images and 40 photo videos a month",
    "Pro nehmen": "Choose Pro",
    "Alles aus Pro sowie:": "Everything in Pro, plus:",
    "15 000 Nachrichten, 1 500 Bilder und 150 Foto-Videos im Monat": "15,000 messages, 1,500 images and 150 photo videos a month",
    "Max nehmen": "Choose Max",
    "Monatlich kündbar, kein Kleingedrucktes. Abgeschlossen und verwaltet wird nach der kostenlosen Anmeldung unter „Mein Plan\".": "Cancel monthly, no fine print. You subscribe and manage it after the free sign-up under “My plan”.",
    "smejj auf deinem Gerät": "smejj on your device",
    "Ohne App-Store, ohne Installation im klassischen Sinn. Ein Klick im Browser und smejj liegt auf dem Startbildschirm wie jede andere App — mit eigenem Fenster, eigenem Symbol und offline nutzbarem Verlauf.": "No app store, no classic installation. One click in the browser and smejj sits on your home screen like any other app — with its own window, its own icon and a history that works offline.",
    "Die drei Anwendungen von iMild": "The three apps by iMild",
    "smejj.com — Denken & Bauen": "smejj.com — Think & build",
    "Fragen, schreiben, Bilder und Videos erstellen. Deine KI für jeden Tag.": "Ask, write, create images and videos. Your AI for every day.",
    "Du bist hier": "You are here",
    "muuny.com — Verbinden": "muuny.com — Connect",
    "Kurze Videos, Geschichten, Menschen und Orte in deiner Nähe — schnell entdecken, am Handy und am Computer.": "Short videos, stories, people and places near you — discover fast on mobile and desktop.",
    "Ansehen": "View",
    "· Eigenes Konto nötig": "· Separate account required",
    "smyst.com — Bewahren": "smyst.com — Preserve",
    "Dein digitaler KI-Zwilling — mit deinem Wissen und deinen Erinnerungen, für Familie und kommende Generationen.": "Your digital AI twin — with your knowledge and memories, for family and generations to come.",
    "So geht das Installieren — je Gerät": "How to install — per device",
    "iPhone & iPad": "iPhone & iPad",
    "Safari öffnen → Teilen-Symbol unten → „Zum Home-Bildschirm\".": "Open Safari → Share icon at the bottom → “Add to Home Screen”.",
    "Android": "Android",
    "Chrome öffnen → Menü oben rechts → „App installieren\".": "Open Chrome → menu at the top right → “Install app”.",
    "Mac & Windows": "Mac & Windows",
    "Chrome oder Edge → Symbol rechts in der Adresszeile → „Installieren\".": "Chrome or Edge → icon on the right of the address bar → “Install”.",
    "Funktioniert offline: einmal geladen, startet smejj auch ohne Netz — deine Gespräche sind da, sobald du wieder online bist.": "Works offline: once loaded, smejj starts without a connection — your conversations are there as soon as you're back online.",
    "Impressum": "Imprint",
    "Datenschutzerklärung": "Privacy policy",
    "Betriebsstatus": "System status",
    "Bereiche": "Sections",
    "Frag mich alles": "Ask me anything",
    "Frage stellen": "Ask a question",
    "smejj.com — Frag alles. Kostenlos.": "smejj.com — Ask anything. Free.",
    "smejj.com — Schreiben, recherchieren, Bilder und Videos erstellen, programmieren. In einem Fenster, kostenlos starten, deine Daten bleiben bei dir.": "smejj.com — Write, research, create images and videos, code. In one window, start for free, your data stays with you."
  };

  function wunschSprache() {
    try {
      var gespeichert = JSON.parse(localStorage.getItem("smejj.settings.v1") || "{}").language;
      if (gespeichert) return String(gespeichert).slice(0, 2).toLowerCase();
    } catch (fehler) { /* ohne Speicher entscheidet der Browser */ }
    var kandidaten = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || "de"];
    return String(kandidaten[0] || "de").slice(0, 2).toLowerCase();
  }

  var aktiv = wunschSprache() !== "de";
  function T(text) {
    if (!aktiv) return text;
    var schluessel = String(text == null ? "" : text).trim();
    return Object.prototype.hasOwnProperty.call(EN, schluessel) ? EN[schluessel] : text;
  }
  window.smejjWillkommenT = T;
  if (!aktiv) return;

  // Textknoten: der Wortlaut (ohne Rand-Leerraum) ist der Schlüssel; der
  // Leerraum bleibt, damit sich kein Abstand verschiebt.
  var laeufer = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
    acceptNode: function (knoten) {
      var eltern = knoten.parentNode && knoten.parentNode.nodeName;
      return (eltern === "SCRIPT" || eltern === "STYLE") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    }
  });
  var knoten;
  while ((knoten = laeufer.nextNode())) {
    var roh = knoten.nodeValue;
    var kern = roh.trim();
    if (!kern || !Object.prototype.hasOwnProperty.call(EN, kern)) continue;
    knoten.nodeValue = roh.replace(kern, EN[kern]);
  }
  var attribute = ["placeholder", "aria-label", "title", "alt"];
  var elemente = document.body.querySelectorAll("[placeholder],[aria-label],[title],[alt]");
  for (var i = 0; i < elemente.length; i += 1) {
    for (var a = 0; a < attribute.length; a += 1) {
      var wert = elemente[i].getAttribute(attribute[a]);
      if (wert && Object.prototype.hasOwnProperty.call(EN, wert.trim())) elemente[i].setAttribute(attribute[a], EN[wert.trim()]);
    }
  }
  document.documentElement.lang = "en";
  document.title = T(document.title);
  var beschreibung = document.querySelector('meta[name="description"]');
  if (beschreibung) beschreibung.setAttribute("content", T(beschreibung.getAttribute("content")));
})();
