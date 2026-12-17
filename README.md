# SporTrack — Esercitazione 3: Responsive e Multimodal Design

## 1. Obiettivo del lavoro

L'esercitazione estende SporTrack a **tre piattaforme di riferimento** — desktop, tablet e smartphone — mantenendo i task della precedente analisi gerarchica. La pagina con il form della palestra introduce inoltre un'interazione multimodale con le **Web Speech API**, mantenendo sempre l'alternativa manuale.


## 2. Struttura dei file

| File | Funzione |
| --- | --- |
| `index.html` | Homepage/Dashboard e sezione Escursioni |
| `palestra.html` | Form per la registrazione di routine, serie, recupero, RPE e note; interazioni vocali |
| `corsa.html` | Pagina contenuti con KPI, traccia GPX, grafico del passo, confronto e obiettivo |
| `style.css` | Layout, componenti, media query, visibilità condizionale |
| `script.js` | Eventi, navigazione, pannelli espandibili, validazione, localStorage, timer e Web Speech API |


## 3. Piattaforme e media query

Sono stati scelte tre aree di test:

- **Desktop: 1440 × 900 px** — regole di base, per schermi di larghezza superiore a **1100 px**;
- **Tablet: 820 × 1180 px** — intervallo **721–1100 px**;
- **Smartphone: 390 × 844 px** — larghezza fino a **720 px**.


### Adattamenti di navigazione

| Desktop | Tablet | Smartphone |
| --- | --- | --- |
| Sidebar estesa con testi e icone | Sidebar stretta a icone | Menu hamburger che apre la navigazione |
| Contenuti distribuiti su più colonne | Contenuti riorganizzati in meno colonne | Contenuti principalmente in una colonna |


### Adattamenti delle pagine

**Dashboard (`index.html`)**: indicatori e card sono affiancati su desktop, riorganizzati sul tablet e più compatti sullo smartphone. Gli indicatori secondari possono essere mostrati tramite un controllo espandibile; non vengono rimossi i dati necessari all'utente.

**Corsa (`corsa.html`)**: su desktop mappa e grafico sono visibili contemporaneamente; sul tablet si dispongono in verticale; sullo smartphone si privilegia una vista per volta, selezionabile attraverso i pulsanti **Mappa / Grafico / Entrambe**. Il punto selezionato nel grafico continua a essere associato al marcatore sulla mappa. I dettagli del confronto sono espandibili.

**Palestra (`palestra.html`)**: il form cambia disposizione, la tabella delle serie diventa una visualizzazione più compatta su smartphone e lo storico/riepilogo possono essere espansi o compressi. La registrazione e la modifica delle serie, il recupero e il salvataggio restano disponibili sulle tre piattaforme.

## 4. La modifica più significativa: controlli del form che compaiono e scompaiono

Per rispondere specificamente alla richiesta di **almeno dieci elementi interattivi nel form** con variazioni in base al dispositivo, sono stati aggiunti tre controlli realistici all'interno del form:

1. **Tempo di recupero:** scelta fra **60, 90 e 120 secondi**; il timer di recupero usa il valore selezionato.
2. **Intensità percepita (RPE):** valore facoltativo da **1 a 10**.
3. **Note sulla serie:** campo di testo facoltativo, massimo **180 caratteri**.

Le nuove informazioni sono associate a **ciascuna serie**, vengono visualizzate nello storico, ripristinate quando si modifica la serie e salvate insieme alla sessione. È presente anche un valore medio RPE nel riepilogo, quando l'utente ha inserito dati RPE.

| Dispositivo | Recupero | RPE | Note |
| --- | --- | --- | --- |
| **Desktop (>1100 px)** | Visibile | Visibile | Visibili |
| **Tablet (721–1100 px)** | Visibile | Nella tendina «Intensità e note» | Nella stessa tendina |
| **Smartphone (≤720 px)** | Nella tendina «Opzioni serie» | Nella stessa tendina | Nella stessa tendina |

**Importante:** «nascosto» significa **non immediatamente visibile**, non «disabilitato» o «inesistente». L'utente può aprire i pannelli e continuare a utilizzare tutti i controlli. I valori inseriti non vengono persi quando il pannello viene richiuso.

### Frammenti CSS effettivi

```css
/* Tablet: recupero sempre visibile; RPE e note espandibili. */
@media (min-width: 721px) and (max-width: 1100px) {
  .set-options-advanced-toggle { display: flex; }
  .set-advanced-fields:not(.is-open) { display: none; }
}

/* Smartphone: l'intero gruppo di opzioni è espandibile. */
@media (max-width: 720px) {
  .set-options-main-toggle { display: flex; }
  .set-options-fields:not(.is-open) { display: none; }
  .set-advanced-fields { display: grid; }
}
```

Su desktop sono visibili direttamente tutti e tre i campi, poiché non si applicano i due meccanismi di chiusura. Il form comprende inoltre selezione routine/esercizio, peso e ripetizioni, conferma e correzione della serie e comandi contestuali di dettatura.

## 5. Interazione multimodale: Web Speech API

Nella pagina Palestra è stato integrato un flusso vocale accessibile **su desktop, tablet e smartphone**, a condizione che il browser supporti le API necessarie e l'utente autorizzi il microfono.

1. L'utente **avvia la sessione** e attiva «Detta serie».
2. Pronuncia, ad esempio, **«Panca piana, 26 chili, 8 ripetizioni»**.
3. `SpeechRecognition` (con fallback `webkitSpeechRecognition` dove necessario) produce una trascrizione in italiano (`it-IT`).
4. Il sistema mostra un'**anteprima visuale** dei valori riconosciuti.
5. L'utente **conferma oppure annulla** la trascrizione. Dopo la conferma, può completare la serie con il normale pulsante del form; **non esiste un salvataggio vocale automatico senza verifica**.
6. Se attivata l'opzione corrispondente, `speechSynthesis` / `SpeechSynthesisUtterance` pronuncia un messaggio di conferma.

La compilazione manuale dei campi rimane sempre disponibile. In caso di browser incompatibile, permesso negato, riconoscimento non valido o mancata corrispondenza, vengono mostrati messaggi di errore o stato appropriati. Su alcune configurazioni il riconoscimento vocale potrebbe richiedere HTTPS o `localhost`, consenso del microfono e un servizio di riconoscimento online. **Non sono registrati o caricati file audio dall'applicazione SporTrack.** La gestione della voce da parte del browser può dipendere da servizi del fornitore del browser.

### Proprietà CARE

| Proprietà | Applicazione concreta |
| --- | --- |
| **C — Complementarietà** | La voce inserisce le informazioni, l'anteprima visuale permette la verifica e il click/touch conferma la compilazione. |
| **A — Assegnamento** | Lo storico dettagliato e il riepilogo sono consultati visivamente; non è prevista una lettura vocale integrale dello storico. |
| **R — Ridondanza** | Una serie registrata è confermata a schermo e, se la lettura è abilitata, anche a voce. |
| **E — Equivalenza** | Peso e ripetizioni possono essere introdotti via tastiera/touch oppure tramite dettatura vocale. |

La presenza della voce su tre piattaforme non annulla il Responsive Design: cambiano la **posizione e la priorità visiva** dei controlli, non la disponibilità della funzione.

## 6. Coerenza con il modello HTA

- **HTA 0**: gestione delle attività e navigazione tra discipline;
- **HTA 1.1–1.4**: importazione della corsa, indicatori, grafico/mappa e confronto; la selezione della vista sullo smartphone aggiunge un sottopasso di navigazione;
- **HTA 2.1–2.4**: avvio della routine, registrazione della serie, recupero, correzione e salvataggio; recupero, RPE e note approfondiscono il task 2.2 senza sostituirlo;
- **HTA 3.1–3.3**: ricerca e salvataggio dell'itinerario nella sezione Escursioni della homepage.

