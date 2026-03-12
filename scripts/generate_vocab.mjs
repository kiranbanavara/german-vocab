import { writeFileSync } from 'node:fs';

const nounPatterns = [
  (w, a) => `${a[0].toUpperCase() + a.slice(1)} ${w} spielt in diesem Thema eine wichtige Rolle.`,
  (w, a) => `Wir haben ${a.toLowerCase()} ${w} heute ausführlich besprochen.`,
  (w, a) => `Ohne ${a.toLowerCase()} ${w} können wir nicht weiterarbeiten.`,
  (w, a) => `Im Kurs analysieren wir ${a.toLowerCase()} ${w} Schritt für Schritt.`,
];

const verbPatterns = [
  (w) => `Wir müssen das Problem sofort ${w}.`,
  (w) => `Im Meeting sollen wir die Ergebnisse klar ${w}.`,
  (w) => `Sie versucht, die Aufgabe alleine zu ${w}.`,
  (w) => `Das Team kann die Situation gut ${w}.`,
];

const adjectivePatterns = [
  (w) => `Die aktuelle Lage ist ziemlich ${w}.`,
  (w) => `Seine Erklärung war besonders ${w}.`,
  (w) => `Für die Prüfung ist dieses Thema ${w}.`,
  (w) => `Der Vorschlag klingt sehr ${w}.`,
];

const phrasePatterns = [
  (w) => `${w}, entscheiden wir uns für Plan B.`,
  (w) => `Im Alltag hilft es, ${w}.`,
  (w) => `Im Bericht steht klar, dass ${w}.`,
  (w) => `Wir merken schnell, dass ${w}.`,
];

const nouns = [
  ['der Vertrag', 'contract'], ['die Vereinbarung', 'agreement'], ['die Voraussetzung', 'requirement'],
  ['die Herausforderung', 'challenge'], ['die Verantwortung', 'responsibility'], ['die Entscheidung', 'decision'],
  ['der Fortschritt', 'progress'], ['die Entwicklung', 'development'], ['die Erfahrung', 'experience'],
  ['der Eindruck', 'impression'], ['die Lösung', 'solution'], ['das Ergebnis', 'result'],
  ['die Möglichkeit', 'possibility'], ['die Gelegenheit', 'opportunity'], ['die Verbesserung', 'improvement'],
  ['die Veränderung', 'change'], ['die Beziehung', 'relationship'], ['die Umgebung', 'environment'],
  ['die Diskussion', 'discussion'], ['die Meinung', 'opinion'], ['die Aussage', 'statement'],
  ['die Zustimmung', 'approval'], ['der Vorschlag', 'proposal'], ['die Anfrage', 'request'],
  ['die Antwort', 'response'], ['die Ursache', 'cause'], ['die Wirkung', 'effect'],
  ['die Bedingung', 'condition'], ['die Ausnahme', 'exception'], ['die Regel', 'rule'],
  ['das Verhalten', 'behavior'], ['die Haltung', 'attitude'], ['das Risiko', 'risk'],
  ['der Vorteil', 'advantage'], ['der Nachteil', 'disadvantage'], ['der Zusammenhang', 'connection'],
  ['die Maßnahme', 'measure'], ['die Abteilung', 'department'], ['die Bewerbung', 'application'],
  ['die Qualifikation', 'qualification'], ['die Fähigkeit', 'ability'], ['die Kompetenz', 'competence'],
  ['die Kenntnis', 'knowledge'], ['die Teilnahme', 'participation'], ['die Zusammenarbeit', 'cooperation'],
  ['die Aufgabe', 'task'], ['der Aufwand', 'effort'], ['die Leistung', 'performance'],
  ['die Wirkung', 'impact'], ['der Beitrag', 'contribution'], ['die Nachfrage', 'demand'],
  ['das Angebot', 'offer'], ['der Markt', 'market'], ['die Branche', 'industry'],
  ['die Wirtschaft', 'economy'], ['die Verwaltung', 'administration'], ['die Behörde', 'authority'],
  ['die Vorschrift', 'regulation'], ['die Genehmigung', 'approval permit'], ['das Verfahren', 'procedure'],
  ['der Antrag', 'application request'], ['die Unterlage', 'document'], ['die Information', 'information'],
  ['der Hinweis', 'hint'], ['der Vorteil', 'benefit'], ['die Verpflichtung', 'obligation'],
  ['die Empfehlung', 'recommendation'], ['die Strategie', 'strategy'], ['das Konzept', 'concept'],
  ['das Ziel', 'goal'], ['die Priorität', 'priority'], ['die Qualität', 'quality'],
  ['die Menge', 'quantity'], ['der Unterschied', 'difference'], ['die Ähnlichkeit', 'similarity'],
  ['die Ursache', 'reason'], ['der Einfluss', 'influence'], ['die Bedeutung', 'meaning'],
  ['die Funktion', 'function'], ['die Struktur', 'structure'], ['die Methode', 'method'],
  ['die Technik', 'technique'], ['die Forschung', 'research'], ['die Analyse', 'analysis'],
  ['die Statistik', 'statistics'], ['die Grundlage', 'basis'], ['die Perspektive', 'perspective'],
  ['die Situation', 'situation'], ['die Stimmung', 'mood'], ['die Erwartung', 'expectation'],
  ['die Erfahrung', 'expertise'], ['die Erinnerung', 'memory'], ['die Aufmerksamkeit', 'attention'],
  ['die Gewohnheit', 'habit'], ['das Interesse', 'interest'], ['die Motivation', 'motivation'],
  ['der Erfolg', 'success'], ['der Misserfolg', 'failure'], ['die Gelegenheit', 'chance'],
  ['die Unterstützung', 'support'], ['die Betreuung', 'supervision'], ['die Schulung', 'training'],
  ['die Weiterbildung', 'further education'], ['die Ausbildung', 'education'], ['das Studium', 'degree studies'],
  ['die Prüfung', 'exam'], ['die Bewertung', 'evaluation'], ['die Rückmeldung', 'feedback'],
  ['die Verbesserung', 'enhancement'], ['die Planung', 'planning'], ['die Umsetzung', 'implementation'],
  ['die Durchführung', 'execution'], ['die Vorbereitung', 'preparation'], ['die Nachbereitung', 'follow-up'],
  ['der Zeitplan', 'schedule'], ['die Frist', 'deadline'], ['die Verzögerung', 'delay'],
  ['die Pünktlichkeit', 'punctuality'], ['die Zuverlässigkeit', 'reliability'], ['die Sicherheit', 'security'],
  ['die Gefahr', 'danger'], ['der Schutz', 'protection'], ['die Gesundheit', 'health'],
  ['die Ernährung', 'nutrition'], ['die Bewegung', 'physical activity'], ['die Umwelt', 'environment'],
  ['der Verbrauch', 'consumption'], ['die Ressource', 'resource'], ['die Nachhaltigkeit', 'sustainability'],
  ['der Fortschritt', 'advancement'], ['die Innovation', 'innovation'], ['die Digitalisierung', 'digitalization'],
  ['die Anwendung', 'application'], ['das Gerät', 'device'], ['die Ausstattung', 'equipment'],
  ['die Verbindung', 'connection'], ['die Störung', 'disruption'], ['der Zugang', 'access'],
  ['die Oberfläche', 'interface'], ['die Datei', 'file'], ['die Daten', 'data'],
  ['der Datenschutz', 'data protection'], ['die Privatsphäre', 'privacy'], ['die Kommunikation', 'communication'],
  ['die Nachricht', 'message'], ['die Mitteilung', 'notice'], ['die Diskussion', 'debate'],
  ['der Konflikt', 'conflict'], ['der Kompromiss', 'compromise'], ['die Lösung', 'resolution'],
  ['die Gerechtigkeit', 'justice'], ['die Verantwortung', 'accountability'], ['die Freiheit', 'freedom'],
  ['die Gleichheit', 'equality'], ['die Vielfalt', 'diversity'], ['die Integration', 'integration'],
  ['die Kultur', 'culture'], ['die Tradition', 'tradition'], ['die Gewohnheit', 'custom'],
  ['die Sprache', 'language'], ['der Ausdruck', 'expression'], ['der Begriff', 'term'],
  ['die Erklärung', 'explanation'], ['die Beschreibung', 'description'], ['die Zusammenfassung', 'summary'],
  ['der Abschnitt', 'section'], ['der Inhalt', 'content'], ['die Quelle', 'source'],
  ['der Vergleich', 'comparison'], ['die Einschätzung', 'assessment'], ['die Entscheidung', 'resolution'],
  ['das Verhältnis', 'ratio'], ['die Reaktion', 'reaction'], ['die Anpassung', 'adaptation'],
  ['die Einführung', 'introduction'], ['die Erweiterung', 'expansion'], ['die Begrenzung', 'limitation'],
  ['der Bereich', 'area'], ['die Ebene', 'level'], ['die Richtung', 'direction'],
  ['die Entfernung', 'distance'], ['die Nähe', 'proximity'], ['der Schwerpunkt', 'focus'],
  ['die Herausforderung', 'difficulty'], ['die Lösungsidee', 'solution idea'], ['die Erkenntnis', 'insight'],
  ['die Beobachtung', 'observation'], ['die Voraussetzung', 'precondition'], ['die Entscheidungskraft', 'decisiveness'],
  ['die Selbstständigkeit', 'independence'], ['die Geduld', 'patience'], ['die Konsequenz', 'consistency'],
  ['die Belastung', 'stress'], ['die Entlastung', 'relief'], ['die Zufriedenheit', 'satisfaction']
];

const verbs = [
  ['analysieren', 'to analyze'], ['beurteilen', 'to assess'], ['bewerten', 'to evaluate'], ['begründen', 'to justify'],
  ['argumentieren', 'to argue'], ['vergleichen', 'to compare'], ['diskutieren', 'to discuss'], ['erläutern', 'to explain'],
  ['beschreiben', 'to describe'], ['zusammenfassen', 'to summarize'], ['feststellen', 'to determine'], ['erkennen', 'to recognize'],
  ['annehmen', 'to assume'], ['vermuten', 'to suspect'], ['bestätigen', 'to confirm'], ['widerlegen', 'to refute'],
  ['überprüfen', 'to verify'], ['nachweisen', 'to prove'], ['entwickeln', 'to develop'], ['verbessern', 'to improve'],
  ['verändern', 'to change'], ['anpassen', 'to adapt'], ['optimieren', 'to optimize'], ['erweitern', 'to extend'],
  ['begrenzen', 'to limit'], ['reduzieren', 'to reduce'], ['steigern', 'to increase'], ['sichern', 'to secure'],
  ['schützen', 'to protect'], ['verhindern', 'to prevent'], ['vermeiden', 'to avoid'], ['riskieren', 'to risk'],
  ['entscheiden', 'to decide'], ['wählen', 'to choose'], ['empfehlen', 'to recommend'], ['vorschlagen', 'to suggest'],
  ['zustimmen', 'to agree'], ['ablehnen', 'to reject'], ['akzeptieren', 'to accept'], ['beantragen', 'to apply for'],
  ['genehmigen', 'to approve'], ['ableiten', 'to derive'], ['durchführen', 'to carry out'], ['umsetzen', 'to implement'],
  ['vorbereiten', 'to prepare'], ['planen', 'to plan'], ['organisieren', 'to organize'], ['koordinieren', 'to coordinate'],
  ['mitarbeiten', 'to collaborate'], ['unterstützen', 'to support'], ['betreuen', 'to supervise'], ['teilnehmen', 'to participate'],
  ['beitragen', 'to contribute'], ['kommunizieren', 'to communicate'], ['mitteilen', 'to inform'], ['informieren', 'to inform'],
  ['erklären', 'to explain'], ['berichten', 'to report'], ['erzählen', 'to tell'], ['darstellen', 'to present'],
  ['vorstellen', 'to present'], ['reagieren', 'to react'], ['handeln', 'to act'], ['verhalten', 'to behave'],
  ['funktionieren', 'to function'], ['scheitern', 'to fail'], ['gelingen', 'to succeed'], ['erreichen', 'to achieve'],
  ['abschließen', 'to complete'], ['beginnen', 'to begin'], ['fortsetzen', 'to continue'], ['unterbrechen', 'to interrupt'],
  ['verschieben', 'to postpone'], ['beschleunigen', 'to accelerate'], ['verzögern', 'to delay'], ['einhalten', 'to comply'],
  ['überschreiten', 'to exceed'], ['erfüllen', 'to fulfill'], ['verpflichten', 'to oblige'], ['erlauben', 'to allow'],
  ['verbieten', 'to forbid'], ['erwarten', 'to expect'], ['hoffen', 'to hope'], ['befürchten', 'to fear'],
  ['vertrauen', 'to trust'], ['zweifeln', 'to doubt'], ['überzeugen', 'to convince'], ['beeinflussen', 'to influence'],
  ['motivieren', 'to motivate'], ['fordern', 'to demand'], ['fördern', 'to promote'], ['ausbilden', 'to train'],
  ['weiterbilden', 'to further train'], ['lernen', 'to learn'], ['studieren', 'to study'], ['prüfen', 'to examine'],
  ['testen', 'to test'], ['messen', 'to measure'], ['berechnen', 'to calculate'], ['schätzen', 'to estimate'],
  ['nutzen', 'to use'], ['verwenden', 'to use'], ['anwenden', 'to apply'], ['bedienen', 'to operate'],
  ['installieren', 'to install'], ['aktualisieren', 'to update'], ['speichern', 'to save'], ['löschen', 'to delete'],
  ['teilen', 'to share'], ['senden', 'to send'], ['empfangen', 'to receive'], ['verbinden', 'to connect'],
  ['trennen', 'to disconnect'], ['laden', 'to load'], ['hochladen', 'to upload'], ['herunterladen', 'to download'],
  ['suchen', 'to search'], ['finden', 'to find'], ['verlieren', 'to lose'], ['gewinnen', 'to win'],
  ['bezahlen', 'to pay'], ['kosten', 'to cost'], ['sparen', 'to save money'], ['investieren', 'to invest'],
  ['verkaufen', 'to sell'], ['kaufen', 'to buy'], ['bestellen', 'to order'], ['liefern', 'to deliver'],
  ['produzieren', 'to produce'], ['konsumieren', 'to consume'], ['recyceln', 'to recycle'], ['entsorgen', 'to dispose'],
  ['reisen', 'to travel'], ['pendeln', 'to commute'], ['ankommen', 'to arrive'], ['abfahren', 'to depart'],
  ['umsteigen', 'to transfer'], ['reservieren', 'to reserve'], ['kündigen', 'to cancel'], ['bestätigen', 'to validate'],
  ['entspannen', 'to relax'], ['sich erholen', 'to recover'], ['sich beschweren', 'to complain'], ['sich bedanken', 'to thank'],
  ['sich entschuldigen', 'to apologize'], ['verhandeln', 'to negotiate'], ['vereinbaren', 'to agree'], ['lösen', 'to solve'],
  ['klären', 'to clarify'], ['bewältigen', 'to cope'], ['übernehmen', 'to take over'], ['abgeben', 'to hand over'],
  ['hinweisen', 'to point out'], ['bemerken', 'to notice'], ['beobachten', 'to observe'], ['erforschen', 'to research'],
  ['entdecken', 'to discover'], ['beweisen', 'to demonstrate'], ['deuten', 'to interpret'], ['einführen', 'to introduce'],
  ['abschaffen', 'to abolish'], ['regeln', 'to regulate'], ['kontrollieren', 'to control'], ['überwachen', 'to monitor'],
  ['dokumentieren', 'to document'], ['protokollieren', 'to log'], ['priorisieren', 'to prioritize'], ['fokussieren', 'to focus'],
  ['entscheiden', 'to determine'], ['berücksichtigen', 'to consider'], ['beachten', 'to pay attention to'], ['ignorieren', 'to ignore'],
  ['anfordern', 'to request'], ['bereitstellen', 'to provide'], ['verwalten', 'to manage'], ['leiten', 'to lead']
];

const adjectives = [
  ['zuverlässig', 'reliable'], ['effektiv', 'effective'], ['effizient', 'efficient'], ['nachhaltig', 'sustainable'],
  ['wichtig', 'important'], ['wesentlich', 'essential'], ['relevant', 'relevant'], ['notwendig', 'necessary'],
  ['möglich', 'possible'], ['unmöglich', 'impossible'], ['typisch', 'typical'], ['ungewöhnlich', 'unusual'],
  ['deutlich', 'clear'], ['unklar', 'unclear'], ['kompliziert', 'complicated'], ['einfach', 'simple'],
  ['präzise', 'precise'], ['genau', 'accurate'], ['gründlich', 'thorough'], ['oberflächlich', 'superficial'],
  ['flexibel', 'flexible'], ['starr', 'rigid'], ['stabil', 'stable'], ['kritisch', 'critical'],
  ['positiv', 'positive'], ['negativ', 'negative'], ['neutral', 'neutral'], ['objektiv', 'objective'],
  ['subjektiv', 'subjective'], ['fair', 'fair'], ['gerecht', 'just'], ['ungerecht', 'unfair'],
  ['freundlich', 'friendly'], ['höflich', 'polite'], ['direkt', 'direct'], ['offen', 'open'],
  ['ehrlich', 'honest'], ['realistisch', 'realistic'], ['praktisch', 'practical'], ['theoretisch', 'theoretical'],
  ['technisch', 'technical'], ['digital', 'digital'], ['analog', 'analog'], ['international', 'international'],
  ['regional', 'regional'], ['lokal', 'local'], ['global', 'global'], ['aktuell', 'current'],
  ['zukünftig', 'future'], ['langfristig', 'long-term'], ['kurzfristig', 'short-term'], ['pünktlich', 'punctual'],
  ['verspätet', 'delayed'], ['sicher', 'safe'], ['gefährlich', 'dangerous'], ['gesund', 'healthy'],
  ['krank', 'sick'], ['belastend', 'stressful'], ['entspannend', 'relaxing'], ['zufrieden', 'satisfied'],
  ['unzufrieden', 'dissatisfied'], ['motiviert', 'motivated'], ['engagiert', 'engaged'], ['selbstständig', 'independent'],
  ['verantwortlich', 'responsible'], ['erfolgreich', 'successful'], ['erfolglos', 'unsuccessful'], ['kreativ', 'creative'],
  ['innovativ', 'innovative'], ['traditionell', 'traditional'], ['modern', 'modern'], ['bekannt', 'well-known'],
  ['unbekannt', 'unknown'], ['üblich', 'common'], ['selten', 'rare'], ['sinnvoll', 'meaningful'],
  ['nützlich', 'useful'], ['überflüssig', 'unnecessary'], ['verfügbar', 'available'], ['begrenzt', 'limited']
];

const phrases = [
  ['meiner Meinung nach', 'in my opinion'], ['im Vergleich zu', 'in comparison to'],
  ['auf jeden Fall', 'in any case'], ['unter anderem', 'among other things'],
  ['zum Beispiel', 'for example'], ['im Grunde genommen', 'basically'],
  ['in Bezug auf', 'with regard to'], ['im Laufe der Zeit', 'over time'],
  ['auf der einen Seite', 'on the one hand'], ['auf der anderen Seite', 'on the other hand'],
  ['es kommt darauf an', 'it depends'], ['ich bin der Ansicht, dass', 'I am of the opinion that'],
  ['zusammenfassend kann man sagen', 'in summary one can say'], ['darüber hinaus', 'in addition'],
  ['dennoch', 'nevertheless'], ['allerdings', 'however'], ['folglich', 'consequently'],
  ['infolgedessen', 'as a result'], ['weder noch', 'neither nor'], ['sowohl als auch', 'both and'],
  ['nicht nur sondern auch', 'not only but also'], ['im Voraus', 'in advance'],
  ['im Nachhinein', 'in retrospect'], ['ohne Zweifel', 'without doubt'],
  ['mit großer Wahrscheinlichkeit', 'with high probability'], ['bei Bedarf', 'if needed'],
  ['im Alltag', 'in everyday life'], ['im Berufsleben', 'in professional life'],
  ['unter Druck', 'under pressure'], ['in erster Linie', 'primarily'],
  ['an erster Stelle', 'in first place'], ['auf lange Sicht', 'in the long run'],
  ['kurz gesagt', 'in short'], ['mit anderen Worten', 'in other words'],
  ['im Gegenteil', 'on the contrary'], ['im Unterschied dazu', 'in contrast to that'],
  ['im Idealfall', 'ideally'], ['im schlimmsten Fall', 'in the worst case'],
  ['im besten Fall', 'in the best case'], ['ab und zu', 'from time to time'],
  ['von Anfang an', 'from the beginning'], ['nach und nach', 'gradually'],
  ['Schritt für Schritt', 'step by step'], ['aus diesem Grund', 'for this reason'],
  ['aus meiner Sicht', 'from my perspective'], ['wie bereits erwähnt', 'as already mentioned'],
  ['zur Verfügung stehen', 'to be available'], ['eine Rolle spielen', 'to play a role'],
  ['in Frage kommen', 'to be considered'], ['zur Sprache bringen', 'to bring up'],
  ['Berücksichtigung finden', 'to be taken into account'], ['in Betracht ziehen', 'to consider'],
  ['zurückgreifen auf', 'to resort to'], ['im Mittelpunkt stehen', 'to be in focus'],
  ['unter Kontrolle haben', 'to have under control'], ['zur Kenntnis nehmen', 'to take note'],
  ['eine Entscheidung treffen', 'to make a decision'], ['Verantwortung übernehmen', 'to take responsibility'],
  ['Prioritäten setzen', 'to set priorities'], ['Kompromisse eingehen', 'to make compromises']
];

function parseNoun(full, english, i) {
  const [article, ...rest] = full.split(' ');
  const word = rest.join(' ');
  return {
    id: `n-${i + 1}`,
    word,
    article,
    english,
    type: 'noun',
    usage: nounPatterns[i % nounPatterns.length](word, article),
  };
}

function parseVerb(word, english, i) {
  return {
    id: `v-${i + 1}`,
    word,
    article: null,
    english,
    type: 'verb',
    usage: verbPatterns[i % verbPatterns.length](word),
  };
}

function parseAdjective(word, english, i) {
  return {
    id: `a-${i + 1}`,
    word,
    article: null,
    english,
    type: 'adjective',
    usage: adjectivePatterns[i % adjectivePatterns.length](word),
  };
}

function parsePhrase(word, english, i) {
  return {
    id: `p-${i + 1}`,
    word,
    article: null,
    english,
    type: 'phrase',
    usage: phrasePatterns[i % phrasePatterns.length](word),
  };
}

const entries = [
  ...nouns.map((n, i) => parseNoun(n[0], n[1], i)),
  ...verbs.map((v, i) => parseVerb(v[0], v[1], i)),
  ...adjectives.map((a, i) => parseAdjective(a[0], a[1], i)),
  ...phrases.map((p, i) => parsePhrase(p[0], p[1], i)),
];

const vocab = entries.slice(0, 500).map((entry, i) => ({ ...entry, id: `b2-${i + 1}` }));

writeFileSync(
  new URL('../data/vocab-b2-500.json', import.meta.url),
  JSON.stringify(vocab, null, 2) + '\n',
  'utf8',
);

console.log(`Generated ${vocab.length} entries.`);
