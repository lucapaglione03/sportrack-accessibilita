// Questa funzione evita di ripetere document.getElementById.
function elemento(id) {
  return document.getElementById(id);
}

// Salviamo soltanto i dati inseriti dall'utente, nel browser corrente.
function leggiDati(nome, alternativa) {
  try {
    return JSON.parse(localStorage.getItem(nome)) || alternativa;
  } catch (errore) {
    return alternativa;
  }
}

function salvaDati(nome, dati) {
  try {
    localStorage.setItem(nome, JSON.stringify(dati));
    return true;
  } catch (errore) {
    alert('Il browser non permette il salvataggio locale.');
    return false;
  }
}

// Si esegue dopo il caricamento della pagina HTML.
document.addEventListener('DOMContentLoaded', function () {
  // Task HTA 0: menu touch su smartphone, sidebar compatta su tablet.
  var menu = elemento('sidebar');
  var menuButton = elemento('menu-button');
  var backdrop = elemento('nav-backdrop');
  function chiudiMenu() {
    menu.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }
  menuButton.addEventListener('click', function () {
    var aperto = menu.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(aperto));
  });
  backdrop.addEventListener('click', chiudiMenu);
  document.addEventListener('keydown', function (evento) {
    if (evento.key === 'Escape') chiudiMenu();
  });
  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', chiudiMenu);
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 720) chiudiMenu();
  });

  if (document.body.dataset.page === 'home') {
    inizializzaHomepage();
  } else if (document.body.dataset.page === 'corsa') {
    inizializzaCorsa();
  } else if (document.body.dataset.page === 'palestra') {
    inizializzaPalestra();
  }
});

// I gruppi espandibili sono utilizzabili su tutte le piattaforme.
// Su desktop/tablet partono aperti; su smartphone partono chiusi.
function collegaEspansione(idPulsante, idContenuto, testoChiuso, testoAperto) {
  var pulsante = elemento(idPulsante);
  var contenuto = elemento(idContenuto);
  if (!pulsante || !contenuto) return;
  var schermoPiccolo = window.matchMedia('(max-width: 720px)');
  function impostaEspansione(aperto) {
    contenuto.classList.toggle('is-open', aperto);
    contenuto.classList.toggle('is-collapsed', !aperto);
    pulsante.setAttribute('aria-expanded', String(aperto));
    pulsante.textContent = aperto ? testoAperto : testoChiuso;
  }
  impostaEspansione(!schermoPiccolo.matches);
  pulsante.addEventListener('click', function () {
    impostaEspansione(contenuto.classList.contains('is-collapsed'));
  });
  schermoPiccolo.addEventListener('change', function (evento) {
    impostaEspansione(!evento.matches);
  });
}

/* ----------------------- HOMEPAGE E ESCURSIONI ----------------------- */
function inizializzaHomepage() {
  // // Gestisce il cambio di sezione aggiornando la pagina visibile ed il menu.
  function cambiaSezione() {
    var nome = location.hash.substring(1) || 'dashboard';
    // Compatibilita' con i vecchi link dell'Esercitazione 2.
    if (nome === 'corsa') {
      window.location.replace('corsa.html');
      return;
    }
    if (!['dashboard', 'escursioni'].includes(nome)) {
      nome = 'dashboard';
    }

    document.querySelectorAll('.page').forEach(function (pagina) {
      pagina.classList.toggle('visible', pagina.id === nome);
    });
    document.querySelectorAll('[data-section]').forEach(function (link) {
      link.classList.toggle('active', link.dataset.section === nome);
    });
    elemento('breadcrumb').textContent = 'SPORTRACK / ' + nome.toUpperCase();
    elemento('sidebar').classList.remove('open');
    elemento('menu-button').setAttribute('aria-expanded', 'false');
  }
  window.addEventListener('hashchange', cambiaSezione);
  cambiaSezione();

  // Gli indicatori secondari sono consultabili e comprimibili anche su PC e tablet.
  // L'interfaccia desktop/tablet parte completa; quella mobile privilegia due KPI.
  var dettagli = elemento('dashboard-details-toggle');
  var metriche = elemento('dashboard-metrics');
  var mobileKpi = window.matchMedia('(max-width: 720px)');
  function impostaIndicatori(aperto) {
    metriche.classList.toggle('details-open', aperto);
    metriche.classList.toggle('metrics-collapsed', !aperto);
    dettagli.setAttribute('aria-expanded', String(aperto));
    dettagli.textContent = aperto ? 'Nascondi indicatori secondari' : 'Mostra tutti gli indicatori';
  }
  impostaIndicatori(!mobileKpi.matches);
  dettagli.addEventListener('click', function () {
    impostaIndicatori(metriche.classList.contains('metrics-collapsed'));
  });
  mobileKpi.addEventListener('change', function (evento) {
    impostaIndicatori(!evento.matches);
  });

  // Nella dashboard sono visualizzate anche le sessioni salvate dall'utente.
  var allenamenti = leggiDati('sportrack_allenamenti', []);
  elemento('total-activities').textContent = String(5 + allenamenti.length).padStart(2, '0');

  // Inseriamo le ultime attività salvate nell'elenco.
  allenamenti.slice(-2).reverse().forEach(function (allenamento) {
    var link = document.createElement('a');
    link.href = 'palestra.html';
    link.className = 'activity';
    var pallino = document.createElement('span');
    pallino.className = 'activity-circle purple-bg';
    pallino.textContent = '✚';
    var testo = document.createElement('span');
    var titolo = document.createElement('strong');
    titolo.textContent = allenamento.routine;
    var dettaglio = document.createElement('small');
    dettaglio.textContent = allenamento.serie.length + ' serie · sessione salvata';
    testo.append(titolo, dettaglio);
    link.append(pallino, testo);
    elemento('activities-list').prepend(link);
  });

  // Escursioni: filtro semplice fra percorsi di esempio.
  var percorsi = [
    { nome: 'Anello del Monte Serra', zona: 'Calci · Toscana', km: '12,1 km', salita: '580 m', tempo: '4 h 10', sport: 'Escursionismo', ore: 4.17 },
    { nome: 'Sentiero panoramico', zona: 'Monte Pisano · Toscana', km: '7,5 km', salita: '310 m', tempo: '2 h 45', sport: 'Trail running', ore: 2.75 },
    { nome: 'Giro collinare', zona: 'Monte Serra · Toscana', km: '19,2 km', salita: '420 m', tempo: '2 h 20', sport: 'Ciclismo', ore: 2.34 }
  ];
  var percorsoScelto = percorsi[0];

  elemento('route-form').addEventListener('submit', function (evento) {
    evento.preventDefault();
    var zona = elemento('area').value.trim().toLowerCase();
    var sport = elemento('sport').value;
    var durata = Number(elemento('max-time').value);
    if (!zona) {
      elemento('route-message').textContent = 'Inserisci una zona da cercare.';
      return;
    }
    var compatibili = percorsi.filter(function (p) {
      var localita = zona.includes('serra') || zona.includes('pisa') || zona.includes('pisano') || zona.includes('toscana') || zona.includes('calci');
      return localita && p.sport === sport && (durata === 0 || p.ore <= durata);
    });
    if (compatibili.length === 0) {
      elemento('route-message').textContent = 'Nessun itinerario dimostrativo corrisponde ai filtri scelti.';
      return;
    }
    percorsoScelto = compatibili[0];
    elemento('route-name').textContent = percorsoScelto.nome;
    elemento('route-area').textContent = percorsoScelto.zona;
    elemento('route-km').textContent = percorsoScelto.km;
    elemento('route-up').textContent = percorsoScelto.salita;
    elemento('route-time').textContent = percorsoScelto.tempo;
    elemento('route-message').textContent = 'Percorso dimostrativo trovato per la disciplina ' + sport + '.';
  });

  elemento('save-route').addEventListener('click', function () {
    var itinerario = { nome: percorsoScelto.nome, offline: elemento('offline').checked };
    if (salvaDati('sportrack_percorso', itinerario)) {
      elemento('route-message').textContent = 'Itinerario salvato nel browser. Opzione offline: ' + (itinerario.offline ? 'attivata (solo dimostrativa).' : 'disattivata.');
    }
  });
  elemento('open-route').addEventListener('click', function () {
    var salvato = leggiDati('sportrack_percorso', null);
    elemento('route-message').textContent = salvato ? 'Percorso salvato: ' + salvato.nome + '. La navigazione GPS non è disponibile nel prototipo.' : 'Salva un itinerario prima di aprirlo.';
  });
}

/* ----------------------- CORSA ----------------------- */
function inizializzaCorsa() {
  // HTA 1.3: il selettore Mappa / Grafico / Entrambe è disponibile ovunque.
  // Desktop e tablet mostrano entrambe le viste all'avvio; mobile la sola mappa.
  // Il punto selezionato resta memorizzato anche quando una vista è nascosta.
  var vistaMobile = window.matchMedia('(max-width: 720px)');
  function impostaVistaCorsa(vista) {
    var mostraMappa = vista === 'map' || vista === 'both';
    var mostraGrafico = vista === 'chart' || vista === 'both';
    document.querySelectorAll('[data-run-view]').forEach(function (bottone) {
      var selezionato = bottone.dataset.runView === vista;
      bottone.classList.toggle('selected', selezionato);
      bottone.setAttribute('aria-pressed', String(selezionato));
    });
    var mappa = elemento('run-map-panel');
    var grafico = elemento('run-chart-panel');
    mappa.classList.toggle('is-active', mostraMappa);
    grafico.classList.toggle('is-active', mostraGrafico);
    mappa.classList.toggle('is-hidden', !mostraMappa);
    grafico.classList.toggle('is-hidden', !mostraGrafico);
  }
  document.querySelectorAll('[data-run-view]').forEach(function (bottone) {
    bottone.addEventListener('click', function () {
      impostaVistaCorsa(bottone.dataset.runView);
    });
  });
  impostaVistaCorsa(vistaMobile.matches ? 'map' : 'both');
  vistaMobile.addEventListener('change', function (evento) {
    impostaVistaCorsa(evento.matches ? 'map' : 'both');
  });

  // Il confronto è espandibile su tutte le piattaforme.
  collegaEspansione('toggle-run-comparison', 'run-comparison-content', 'Mostra confronto', 'Nascondi confronto');

  // Corsa: pulsanti che collegano graficamente un punto e la mappa.
  document.querySelectorAll('.point-button').forEach(function (bottone) {
    bottone.addEventListener('click', function () {
      document.querySelectorAll('.point-button').forEach(function (altro) {
        altro.classList.remove('selected');
      });
      bottone.classList.add('selected');
      elemento('pace-cursor').setAttribute('x1', bottone.dataset.paceX);
      elemento('pace-cursor').setAttribute('x2', bottone.dataset.paceX);
      elemento('map-marker').setAttribute('cx', bottone.dataset.mapX);
      elemento('map-marker').setAttribute('cy', bottone.dataset.mapY);
      elemento('run-point-status').textContent = bottone.textContent + ' selezionato: apri la vista Mappa per vedere il punto corrispondente.';
    });
  });

  // Salvataggio del testo di un obiettivo.
  elemento('goal').value = leggiDati('sportrack_obiettivo', 'Migliorare il passo medio sui 10 km');
  elemento('save-goal').addEventListener('click', function () {
    var obiettivo = elemento('goal').value.trim();
    if (!obiettivo) {
      elemento('goal-message').textContent = 'Scrivi prima un obiettivo.';
      return;
    }
    if (salvaDati('sportrack_obiettivo', obiettivo)) {
      elemento('goal-message').textContent = 'Obiettivo salvato nel browser.';
    }
  });

  // Importazione GPX: legge le coordinate e mostra una traccia sulla mappa (Possibilità di caricare un percorso e visualizzarlo).
  elemento('gpx-file').addEventListener('change', function () {
    var file = this.files[0];
    if (!file) return;
    var lettore = new FileReader();
    lettore.onload = function () {
      var xml = new DOMParser().parseFromString(lettore.result, 'application/xml');
      var punti = Array.from(xml.getElementsByTagName('trkpt'));
      var messaggio = elemento('gpx-message');
      if (xml.querySelector('parsererror') || punti.length < 2) {
        messaggio.textContent = 'Il file GPX non contiene almeno due punti validi.';
        return;
      }

      // Un attributo lat/lon mancante non è una coordinata zero.
      // Controlliamo anche i limiti geografici prima di calcolare la distanza.
      var coordinate = punti.map(function (punto) {
        var latTesto = punto.getAttribute('lat');
        var lonTesto = punto.getAttribute('lon');
        if (latTesto === null || lonTesto === null || !latTesto.trim() || !lonTesto.trim()) return null;
        var lat = Number(latTesto), lon = Number(lonTesto);
        return Number.isFinite(lat) && Number.isFinite(lon) &&
          lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180 ? {lat:lat, lon:lon} : null;
      });
      if (coordinate.some(function (punto) { return punto === null; })) {
        messaggio.textContent = 'Il file GPX contiene coordinate mancanti o non valide. Controlla il tracciato.';
        return;
      }
      if (coordinate.length < 2) {
        messaggio.textContent = 'Il file GPX non contiene abbastanza coordinate valide.';
        return;
      }

      // Calcola la distanza sommando i segmenti successivi (formula approssimata).
      var distanza = 0;
      for (var i = 1; i < coordinate.length; i++) {
        var a = coordinate[i - 1], b = coordinate[i];
        var lat = (a.lat + b.lat) / 2 * Math.PI / 180;
        var x = (b.lon - a.lon) * Math.cos(lat) * 111.32;
        var y = (b.lat - a.lat) * 111.32;
        distanza += Math.sqrt(x * x + y * y);
      }
      elemento('run-distance').textContent = distanza.toFixed(2).replace('.', ',') + ' km';

      // Disegna il tracciato in scala senza espandere un array enorme
      // in Math.min/Math.max (che potrebbe superare il limite di argomenti).
      var minLat = Infinity, maxLat = -Infinity, minLon = Infinity, maxLon = -Infinity;
      coordinate.forEach(function (p) {
        minLat = Math.min(minLat, p.lat); maxLat = Math.max(maxLat, p.lat);
        minLon = Math.min(minLon, p.lon); maxLon = Math.max(maxLon, p.lon);
      });
      var ampLat = maxLat - minLat || 1, ampLon = maxLon - minLon || 1;
      function proietta(p) {
        return {
          x: 40 + (p.lon - minLon) / ampLon * 440,
          y: 250 - (p.lat - minLat) / ampLat * 210
        };
      }
      var passo = Math.max(1, Math.ceil(coordinate.length / 150));
      var puntiDisegnati = coordinate.filter(function (_, index) { return index % passo === 0; });
      if (puntiDisegnati[puntiDisegnati.length - 1] !== coordinate[coordinate.length - 1]) {
        puntiDisegnati.push(coordinate[coordinate.length - 1]);
      }
      var linea = puntiDisegnati.map(function (p) {
        var q = proietta(p);
        return q.x.toFixed(1) + ',' + q.y.toFixed(1);
      }).join(' ');
      elemento('gps-line').setAttribute('points', linea);
      // Il marcatore rimane sul percorso anche dopo aver importato un GPX.
      var puntoIniziale = proietta(coordinate[0]);
      elemento('map-marker').setAttribute('cx', puntoIniziale.x.toFixed(1));
      elemento('map-marker').setAttribute('cy', puntoIniziale.y.toFixed(1));
      var pulsantiPunti = Array.from(document.querySelectorAll('.point-button'));
      pulsantiPunti.forEach(function (bottone, indice) {
        var campione = coordinate[Math.round((indice + 1) / (pulsantiPunti.length + 1) * (coordinate.length - 1))];
        var punto = proietta(campione);
        bottone.dataset.mapX = punto.x.toFixed(1);
        bottone.dataset.mapY = punto.y.toFixed(1);
      });
      messaggio.textContent = 'GPX caricato: ' + coordinate.length + ' punti. Distanza stimata ' + distanza.toFixed(2) + ' km. Durata, passo, dislivello e grafico del ritmo rimangono dimostrativi.';
    };
    lettore.onerror = function () {
      elemento('gpx-message').textContent = 'Impossibile leggere il file GPX. Riprova con un altro file.';
    };
    lettore.readAsText(file);
  });

}

/* ----------------------- PALESTRA ----------------------- */
function inizializzaPalestra() {
  var routine = {
    full: ['Panca piana (manubri)', 'Lat machine', 'Squat', 'Shoulder press', 'Curl bicipiti', 'Pushdown tricipiti'],
    upper: ['Panca piana (manubri)', 'Lat machine', 'Shoulder press', 'Curl bicipiti'],
    legs: ['Squat', 'Affondi', 'Leg extension', 'Plank']
  };
  var serie = [];             // Serie registrate durante la sessione.
  var attiva = false;         // True dopo aver premuto Avvia sessione.
  var modifica = -1;          // Indice della serie da correggere; -1 = nuova serie.
  var inizio = 0;             // Timestamp iniziale della sessione.
  var secondi = 90;           // Timer di recupero da 90 secondi.
  var timerAttivo = false;

  // Opzioni facoltative associate alla singola serie.
  function recuperoSelezionato() {
    return Number(elemento('series-recovery').value) || 90;
  }

  function collegaOpzioni(idPulsante, idPannello, chiuso, aperto) {
    var pulsante = elemento(idPulsante);
    var pannello = elemento(idPannello);
    pulsante.addEventListener('click', function () {
      var visibile = pannello.classList.toggle('is-open');
      pulsante.setAttribute('aria-expanded', String(visibile));
      pulsante.firstChild.textContent = visibile ? aperto + ' ' : chiuso + ' ';
    });
  }
  collegaOpzioni('toggle-series-options', 'series-options-fields',
    'Opzioni serie: recupero, intensità e note', 'Nascondi opzioni serie');
  collegaOpzioni('toggle-series-advanced', 'series-advanced-fields',
    'Intensità e note', 'Nascondi intensità e note');

  // Il recupero selezionato aggiorna il timer quando è fermo.
  elemento('series-recovery').addEventListener('change', function () {
    if (!timerAttivo) {
      secondi = recuperoSelezionato();
      mostraTimer();
    }
  });

  // Modalità vocale su PC, tablet e smartphone: richiede sessione attiva e browser compatibile.
  // CARE: equivalenza voce/tastiera, complementarietà voce+conferma touch,
  // ridondanza conferma a schermo+voce, assegnamento storico alla vista.
  var SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
  var riconoscimento = null;
  var inAscolto = false;
  var bozzaVocale = null;
  var confermaDaDettatura = false; // Distingue la serie dettata da quella digitata.
  var annullamentoVocale = false;
  var sintesiDisponibile = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function statoVoce(testo, tipo) {
    var messaggio = elemento('voice-status');
    messaggio.textContent = testo;
    messaggio.classList.toggle('is-error', tipo === 'errore');
    messaggio.classList.toggle('is-success', tipo === 'successo');
  }

  function aggiornaPulsantiVoce() {
    elemento('voice-start').disabled = !attiva || !SpeechRecognitionAPI || inAscolto;
    elemento('voice-cancel').disabled = !inAscolto && !bozzaVocale;
  }

  // Converte numeri italiani semplici (es. "otto", "ventisei") in cifre.
  // Le frasi numeriche troppo ambigue restano non riconosciute.
  function numeroItaliano(parola) {
    var unita = {zero:0, uno:1, una:1, un:1, due:2, tre:3, quattro:4, cinque:5, sei:6, sette:7, otto:8, nove:9};
    var piccoli = {dieci:10, undici:11, dodici:12, tredici:13, quattordici:14, quindici:15, sedici:16, diciassette:17, diciotto:18, diciannove:19, cento:100};
    var decine = {venti:20, trenta:30, quaranta:40, cinquanta:50, sessanta:60, settanta:70, ottanta:80, novanta:90};
    if (Object.prototype.hasOwnProperty.call(unita, parola)) return unita[parola];
    if (Object.prototype.hasOwnProperty.call(piccoli, parola)) return piccoli[parola];
    if (Object.prototype.hasOwnProperty.call(decine, parola)) return decine[parola];
    for (var d in decine) {
      if (!Object.prototype.hasOwnProperty.call(decine, d)) continue;
      for (var u in unita) {
        if (unita[u] === 0) continue;
        var forma = (unita[u] === 1 || unita[u] === 8) ? d.slice(0, -1) + u : d + u;
        if (parola === forma) return decine[d] + unita[u];
      }
    }
    return null;
  }

  function normalizzaNumeriVocali(frase) {
    return frase.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\b[a-z]+\b/g, function (parola) {
        var numero = numeroItaliano(parola);
        return numero === null ? parola : String(numero);
      }).replace(/(\d+)\s+(?:virgola|punto)\s+(\d+)/g, '$1.$2');
  }

  // Estrae solo quantità accompagnate da un'etichetta o da un'unità;
  // non indovina l'ordine di due numeri pronunciati senza contesto.
  function analizzaDettatura(trascrizione) {
    var frase = normalizzaNumeriVocali(trascrizione);
    var pesoMatch = frase.match(/\b(?:peso|carico)\s*(?:di\s*)?(\d+(?:[.,]\d+)?)/) ||
      frase.match(/\b(\d+(?:[.,]\d+)?)\s*(?:kg|chili|kili|chilo|kilo|chilogrammi|chilogrammo)\b/);
    var repsMatch = frase.match(/\b(?:ripetizioni|ripetizione|rip|reps)\s*(\d+)\b/) ||
      frase.match(/\b(\d+)\s*(?:ripetizioni|ripetizione|rip|reps)\b/);
    if (!pesoMatch || !repsMatch) {
      return {errore:'Non ho identificato entrambi i valori. Prova a dire «26 chili, 8 ripetizioni».'};
    }
    var peso = Number(pesoMatch[1].replace(',', '.'));
    var ripetizioni = Number(repsMatch[1]);
    if (!Number.isFinite(peso) || peso < 0 || peso > 1000 || !Number.isInteger(ripetizioni) || ripetizioni < 1 || ripetizioni > 300) {
      return {errore:'Valori fuori intervallo: peso tra 0 e 1000 kg; ripetizioni tra 1 e 300.'};
    }
    var esercizio = elemento('exercise').value;
    var alternative = {
      'Panca piana (manubri)': ['panca piana', 'panca'],
      'Lat machine': ['lat machine'], 'Squat': ['squat'],
      'Shoulder press': ['shoulder press'], 'Curl bicipiti': ['curl bicipiti', 'curl'],
      'Pushdown tricipiti': ['pushdown'], 'Affondi': ['affondi'],
      'Leg extension': ['leg extension'], 'Plank': ['plank']
    };
    Array.from(elemento('exercise').options).forEach(function (opzione) {
      var varianti = alternative[opzione.value] || [];
      if (varianti.some(function (nome) { return frase.includes(nome); })) esercizio = opzione.value;
    });
    return {peso:peso, ripetizioni:ripetizioni, esercizio:esercizio, testo:trascrizione};
  }

  function chiudiAnteprimaVoce() {
    bozzaVocale = null;
    elemento('voice-preview').hidden = true;
    aggiornaPulsantiVoce();
  }

  function fermaVoce() {
    if (inAscolto && riconoscimento) {
      annullamentoVocale = true;
      try { riconoscimento.abort(); } catch (errore) { /* Nessun ascolto attivo. */ }
    }
    inAscolto = false;
    elemento('voice-start').classList.remove('is-listening');
    chiudiAnteprimaVoce();
  }

  // La sintesi è facoltativa: l'utente deve abilitarla esplicitamente.
  function pronunciaConferma(testo) {
    if (!elemento('voice-feedback').checked || !sintesiDisponibile) return;
    try {
      window.speechSynthesis.cancel();
      var messaggio = new window.SpeechSynthesisUtterance(testo);
      messaggio.lang = 'it-IT';
      messaggio.rate = 0.95;
      window.speechSynthesis.speak(messaggio);
    } catch (errore) {
      statoVoce('Feedback vocale non disponibile. La conferma visiva resta attiva.', 'errore');
    }
  }

  // Il pannello vocale è visibile su tutte le piattaforme.
  // Se il browser non offre il riconoscimento, il modulo manuale resta intatto.
  if (!SpeechRecognitionAPI) {
    statoVoce('Riconoscimento vocale non disponibile in questo browser. Puoi inserire i dati manualmente.', 'errore');
  }
  if (!sintesiDisponibile) {
    elemento('voice-feedback').disabled = true;
    elemento('voice-feedback').parentElement.title = 'Sintesi vocale non disponibile in questo browser';
  }
  aggiornaPulsantiVoce();

  elemento('voice-start').addEventListener('click', function () {
    if (!attiva || inAscolto || !SpeechRecognitionAPI) return;
    chiudiAnteprimaVoce();
    annullamentoVocale = false;
    try {
      riconoscimento = new SpeechRecognitionAPI();
      riconoscimento.lang = 'it-IT';
      riconoscimento.interimResults = false;
      riconoscimento.maxAlternatives = 1;
      riconoscimento.onstart = function () {
        inAscolto = true;
        elemento('voice-start').classList.add('is-listening');
        statoVoce('Sto ascoltando… Pronuncia peso e ripetizioni.');
        aggiornaPulsantiVoce();
      };
      riconoscimento.onresult = function (evento) {
        if (annullamentoVocale || !attiva) return;
        var testo = evento.results[0][0].transcript;
        var dati = analizzaDettatura(testo);
        if (dati.errore) {
          chiudiAnteprimaVoce();
          statoVoce(dati.errore, 'errore');
          return;
        }
        bozzaVocale = dati;
        elemento('voice-transcript').textContent = dati.testo;
        elemento('voice-exercise').textContent = dati.esercizio;
        elemento('voice-weight').textContent = dati.peso.toLocaleString('it-IT') + ' kg';
        elemento('voice-reps').textContent = String(dati.ripetizioni);
        elemento('voice-preview').hidden = false;
        statoVoce('Dettatura riconosciuta. Controlla i dati prima di confermarli.', 'successo');
        aggiornaPulsantiVoce();
      };
      riconoscimento.onerror = function (evento) {
        if (annullamentoVocale) return;
        var errori = {
          'not-allowed':'Permesso microfono negato. Controlla le autorizzazioni del browser oppure usa il form.',
          'service-not-allowed':'Servizio vocale non autorizzato. Usa il form manuale.',
          'audio-capture':'Microfono non disponibile. Usa il form manuale.',
          'no-speech':'Non ho sentito alcuna voce. Riprova.',
          'network':'Servizio di riconoscimento non raggiungibile. Verifica la connessione o usa il form.',
          'language-not-supported':'Riconoscimento in italiano non supportato da questo browser.'
        };
        statoVoce(errori[evento.error] || 'Dettatura non riuscita. Puoi riprovare o inserire i dati manualmente.', 'errore');
      };
      riconoscimento.onend = function () {
        inAscolto = false;
        elemento('voice-start').classList.remove('is-listening');
        aggiornaPulsantiVoce();
      };
      riconoscimento.start();
    } catch (errore) {
      inAscolto = false;
      statoVoce('Impossibile avviare il riconoscimento. Controlla permessi e compatibilità del browser.', 'errore');
      aggiornaPulsantiVoce();
    }
  });

  elemento('voice-cancel').addEventListener('click', function () {
    fermaVoce();
    statoVoce('Dettatura annullata. Puoi continuare manualmente.');
  });

  elemento('voice-confirm').addEventListener('click', function () {
    if (!attiva || !bozzaVocale) return;
    elemento('exercise').value = bozzaVocale.esercizio;
    elemento('weight').value = String(bozzaVocale.peso);
    elemento('reps').value = String(bozzaVocale.ripetizioni);
    confermaDaDettatura = true; // La serie NON è ancora registrata: il form deve essere inviato.
    elemento('weight-error').textContent = '';
    elemento('reps-error').textContent = '';
    chiudiAnteprimaVoce();
    statoVoce('Dati inseriti nel form. La serie non è ancora registrata: premi «Completa serie».');
    elemento('add-set').focus();
  });

  // Se l'utente interviene manualmente dopo la dettatura, il salvataggio è manuale.
  ['exercise', 'weight', 'reps'].forEach(function (id) {
    elemento(id).addEventListener('input', function () { confermaDaDettatura = false; });
  });

  // HTA 2.2: storico e riepilogo sono espandibili anche su desktop e tablet.
  collegaEspansione('toggle-gym-history', 'gym-history', 'Mostra serie', 'Nascondi serie');
  collegaEspansione('toggle-gym-summary', 'gym-summary-content', 'Mostra dati', 'Nascondi dati');

  // Carica gli esercizi della routine selezionata nel menu.
  function aggiornaRoutine() {
    var codice = elemento('routine').value;
    var nome = elemento('routine').selectedOptions[0].text;
    elemento('routine-name').textContent = nome;
    var seriePreviste = routine[codice].length * 3;
    elemento('routine-description').textContent = routine[codice].length + ' esercizi · ' + seriePreviste + ' serie previste · durata indicativa';
    elemento('summary-sets').textContent = serie.length + ' / ' + seriePreviste;
    var menuEsercizi = elemento('exercise');
    menuEsercizi.innerHTML = '';
    routine[codice].forEach(function (esercizio) {
      var opzione = document.createElement('option');
      opzione.textContent = esercizio;
      menuEsercizi.append(opzione);
    });
    elemento('exercise-label').textContent = 'ESERCIZIO 1 DI ' + routine[codice].length;
  }
  elemento('routine').addEventListener('change', aggiornaRoutine);
  aggiornaRoutine();

  // Avviare la sessione abilita i campi di registrazione.
  elemento('start-workout').addEventListener('click', function () {
    if (attiva && serie.length && !confirm('Ricominciare? Le serie di questa sessione non ancora salvata andranno perse.')) return;
    attiva = true;
    serie = [];
    modifica = -1;
    inizio = Date.now();
    timerAttivo = false;
    secondi = recuperoSelezionato();
    mostraTimer();
    elemento('timer-toggle').textContent = '▶ Avvia';
    elemento('summary-time').textContent = '0 min';
    elemento('final-summary').hidden = true;
    elemento('cancel-edit').hidden = true;
    elemento('add-set').textContent = '✓ Completa serie';
    elemento('weight').value = '';
    elemento('reps').value = '';
    confermaDaDettatura = false;
    elemento('series-rpe').value = '';
    elemento('series-notes').value = '';
    elemento('routine').disabled = true;
    elemento('start-workout').disabled = true;
    elemento('session-state').textContent = '● Sessione attiva';
    ['exercise', 'weight', 'reps', 'add-set', 'new-set'].forEach(function (id) { elemento(id).disabled = false; });
    elemento('workout-message').textContent = 'Sessione avviata: puoi inserire la prima serie.';
    statoVoce(SpeechRecognitionAPI ? 'Puoi dettare una serie o utilizzare i campi manuali.' : 'La dettatura non è disponibile: usa i campi manuali.', SpeechRecognitionAPI ? '' : 'errore');
    aggiornaPulsantiVoce();
    aggiornaTabella();
    elemento('weight').focus();
  });

  // Questo evento legge e controlla i dati del form.
  elemento('set-form').addEventListener('submit', function (evento) {
    evento.preventDefault();
    if (!attiva) return;
    var peso = Number(elemento('weight').value);
    var ripetizioni = Number(elemento('reps').value);
    var pesoValido = elemento('weight').value !== '' && peso >= 0 && peso <= 1000 && Number.isFinite(peso);
    var ripetizioniValide = elemento('reps').value !== '' && Number.isInteger(ripetizioni) && ripetizioni >= 1 && ripetizioni <= 300;
    elemento('weight-error').textContent = pesoValido ? '' : 'Inserisci un peso tra 0 e 1000 kg.';
    elemento('reps-error').textContent = ripetizioniValide ? '' : 'Inserisci da 1 a 300 ripetizioni intere.';
    if (!pesoValido || !ripetizioniValide) return;

    var rpeTesto = elemento('series-rpe').value;
    var rpe = rpeTesto === '' ? null : Number(rpeTesto);
    var note = elemento('series-notes').value.trim();
    if ((rpe !== null && (!Number.isInteger(rpe) || rpe < 1 || rpe > 10)) || note.length > 180) {
      elemento('workout-message').textContent = 'Controlla intensità (da 1 a 10) e note (massimo 180 caratteri).';
      return;
    }

    var nuovaSerie = {
      esercizio: elemento('exercise').value, peso: peso, ripetizioni: ripetizioni,
      recupero: recuperoSelezionato(), rpe: rpe, note: note
    };
    if (modifica === -1) {
      serie.push(nuovaSerie);
      elemento('workout-message').textContent = 'Serie completata e registrata.';
    } else {
      serie[modifica] = nuovaSerie;
      elemento('workout-message').textContent = 'Serie modificata con successo.';
    }
    var modificaSalvata = modifica !== -1;
    var salvataDaDettatura = confermaDaDettatura;
    confermaDaDettatura = false;
    modifica = -1;
    elemento('add-set').textContent = '✓ Completa serie';
    elemento('cancel-edit').hidden = true;
    elemento('weight').value = '';
    elemento('reps').value = '';
    confermaDaDettatura = false;
    elemento('series-rpe').value = '';
    elemento('series-notes').value = '';
    aggiornaTabella();
    if (!modificaSalvata) avviaRecupero();
    // La serie è definitiva: non mantenere una vecchia anteprima vocale.
    fermaVoce();
    if (SpeechRecognitionAPI) {
      if (salvataDaDettatura && !modificaSalvata) {
        statoVoce('Serie registrata. Puoi dettare la prossima serie.', 'successo');
      } else {
        statoVoce('Dettatura disponibile per la prossima serie.');
      }
    }
    pronunciaConferma(modificaSalvata ? 'Serie modificata con successo.' : 'Serie registrata. Recupero di ' + recuperoSelezionato() + ' secondi.');
  });

  // Mostra i dati dell'allenamento in una tabella di riepilogo.
  function aggiornaTabella() {
    var tabella = elemento('sets-table');
    tabella.innerHTML = '';
    if (serie.length === 0) {
      tabella.innerHTML = '<tr><td colspan="6" class="empty">Nessuna serie registrata.</td></tr>';
    }
    serie.forEach(function (s, indice) {
      var riga = document.createElement('tr');
      riga.className = 'saved-row';
      // Non interpoliamo le note dell'utente in HTML: vengono inserite come testo.
      riga.innerHTML = '<td>' + (indice + 1) + '</td><td></td><td>' + s.peso + ' kg</td><td>' + s.ripetizioni + '</td><td>✓ Completata</td><td><button type="button">Modifica</button></td>';
      var descrizione = document.createElement('span');
      descrizione.className = 'set-exercise-details';
      var titolo = document.createElement('strong');
      titolo.textContent = s.esercizio;
      var dettagli = document.createElement('small');
      dettagli.textContent = 'Recupero: ' + (s.recupero || 90) + ' s' +
        (s.rpe !== null && s.rpe !== undefined ? ' · RPE: ' + s.rpe + '/10' : '') +
        (s.note ? ' · Note: ' + s.note : '');
      descrizione.append(titolo, dettagli);
      riga.children[1].append(descrizione);
      riga.querySelector('button').addEventListener('click', function () {
        modifica = indice;
        elemento('exercise').value = s.esercizio;
        elemento('weight').value = s.peso;
        elemento('reps').value = s.ripetizioni;
        elemento('series-recovery').value = String(s.recupero || 90);
        elemento('series-rpe').value = s.rpe == null ? '' : String(s.rpe);
        elemento('series-notes').value = s.note || '';
        elemento('add-set').textContent = '✓ Salva modifica';
        elemento('cancel-edit').hidden = false;
        elemento('weight').focus();
      });
      tabella.append(riga);
    });
    var totale = serie.reduce(function (somma, s) { return somma + s.peso * s.ripetizioni; }, 0);
    elemento('summary-sets').textContent = serie.length + ' / ' + (routine[elemento('routine').value].length * 3);
    elemento('summary-volume').textContent = totale.toLocaleString('it-IT') + ' kg';
    var rpeRegistrati = serie.filter(function (s) { return Number.isInteger(s.rpe); });
    var rpeMedio = rpeRegistrati.length ?
      rpeRegistrati.reduce(function (somma, s) { return somma + s.rpe; }, 0) / rpeRegistrati.length : null;
    elemento('summary-rpe').textContent = rpeMedio === null ? '—' : rpeMedio.toFixed(1).replace('.', ',') + ' / 10';
    elemento('sets-counter').textContent = serie.length + ' SERIE';
    elemento('save-workout').disabled = !attiva || serie.length === 0;
  }

  elemento('cancel-edit').addEventListener('click', function () {
    modifica = -1;
    elemento('add-set').textContent = '✓ Completa serie';
    elemento('cancel-edit').hidden = true;
    var recuperoCorrente = recuperoSelezionato();
    elemento('set-form').reset();
    elemento('series-recovery').value = String(recuperoCorrente);
  });
  elemento('new-set').addEventListener('click', function () {
    elemento('cancel-edit').click();
    elemento('weight').focus();
  });

  // Timer di recupero: tasto pausa e avvia.
  function mostraTimer() {
    var min = String(Math.floor(secondi / 60)).padStart(2, '0');
    var sec = String(secondi % 60).padStart(2, '0');
    elemento('timer-display').textContent = min + ':' + sec;
  }
  function avviaRecupero() {
    secondi = recuperoSelezionato();
    timerAttivo = true;
    elemento('timer-toggle').textContent = 'Ⅱ Pausa';
    mostraTimer();
  }
  elemento('timer-toggle').addEventListener('click', function () {
    // Dopo la fine del conto alla rovescia, riparte dal recupero scelto.
    if (!timerAttivo && secondi === 0) secondi = recuperoSelezionato();
    timerAttivo = !timerAttivo;
    elemento('timer-toggle').textContent = timerAttivo ? 'Ⅱ Pausa' : '▶ Avvia';
    mostraTimer();
  });
  elemento('timer-reset').addEventListener('click', function () {
    secondi = recuperoSelezionato();
    timerAttivo = false;
    elemento('timer-toggle').textContent = '▶ Avvia';
    mostraTimer();
  });
  setInterval(function () {
    if (timerAttivo && secondi > 0) secondi--;
    if (secondi === 0 && timerAttivo) {
      timerAttivo = false;
      elemento('timer-toggle').textContent = '▶ Avvia';
    }
    mostraTimer();
    if (attiva) {
      var minuti = Math.floor((Date.now() - inizio) / 60000);
      elemento('summary-time').textContent = minuti + ' min';
    }
  }, 1000);

  // Riepilogo e salvataggio del lavoro dell'utente.
  function mostraRiepilogo() {
    if (serie.length === 0) {
      elemento('workout-message').textContent = 'Registra almeno una serie per vedere il riepilogo.';
      return;
    }
    var totale = serie.reduce(function (somma, s) { return somma + s.peso * s.ripetizioni; }, 0);
    elemento('final-text').textContent = elemento('routine-name').textContent + ': ' + serie.length + (serie.length === 1 ? ' serie completata, volume complessivo ' : ' serie completate, volume complessivo ') + totale.toLocaleString('it-IT') + ' kg.';
    elemento('final-summary').hidden = false;
  }
  elemento('preview-workout').addEventListener('click', mostraRiepilogo);
  elemento('close-summary').addEventListener('click', function () { elemento('final-summary').hidden = true; });
  elemento('save-workout').addEventListener('click', function () {
    if (!attiva || serie.length === 0) return;
    var allenamenti = leggiDati('sportrack_allenamenti', []);
    allenamenti.push({
      routine: elemento('routine-name').textContent,
      data: new Date().toLocaleDateString('it-IT'),
      serie: serie.slice()
    });
    if (!salvaDati('sportrack_allenamenti', allenamenti)) return;
    mostraRiepilogo();
    attiva = false;
    timerAttivo = false;
    elemento('timer-toggle').textContent = '▶ Avvia';
    fermaVoce();
    statoVoce('Sessione conclusa. Avvia un nuovo allenamento per usare la dettatura.');
    elemento('routine').disabled = false;
    elemento('start-workout').disabled = false;
    ['exercise', 'weight', 'reps', 'add-set', 'new-set'].forEach(function (id) { elemento(id).disabled = true; });
    elemento('save-workout').disabled = true;
    elemento('session-state').textContent = '✓ Sessione salvata';
    elemento('workout-message').textContent = 'Allenamento salvato nel browser. Puoi tornare alla Dashboard.';
  });
}
