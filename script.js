const BATCH_SIZE = 25;
const USER_CHAPTERS_KEY = 'germanFlashUserChapters.v1';
const CURRENT_CHAPTER_KEY = 'germanFlashCurrentChapter.v1';
const SR_PROGRESS_KEY = 'germanFlashSrProgress.v1';
const ACTIVITY_KEY = 'germanFlashActivity.v1';

const MODES = {
  STUDY: 'study',
  QUIZ: 'quiz',
  ADMIN: 'admin',
};

const state = {
  mode: MODES.STUDY,
  chapters: [],
  chapterMap: new Map(),
  currentChapterId: null,
  allCards: [],
  activeCards: [],
  current: 0,
  flipped: false,
  userChapters: loadUserChapters(),
  srProgress: loadSrProgress(),
  activity: loadActivity(),
  quiz: {
    questions: [],
    index: 0,
    score: 0,
    answered: false,
  },
};

const els = {
  tabStudyBtn: document.getElementById('tabStudyBtn'),
  tabQuizBtn: document.getElementById('tabQuizBtn'),
  tabAdminBtn: document.getElementById('tabAdminBtn'),
  currentChapterPill: document.getElementById('currentChapterPill'),
  changeChapterBtn: document.getElementById('changeChapterBtn'),
  openQuizBtn: document.getElementById('openQuizBtn'),

  chapterPickerPanel: document.getElementById('chapterPickerPanel'),
  chapterRadioList: document.getElementById('chapterRadioList'),
  switchChapterBtn: document.getElementById('switchChapterBtn'),
  cancelChapterPickerBtn: document.getElementById('cancelChapterPickerBtn'),
  chapterMeta: document.getElementById('chapterMeta'),

  studyStatsPanel: document.getElementById('studyStatsPanel'),
  streakText: document.getElementById('streakText'),
  masteryText: document.getElementById('masteryText'),
  levelText: document.getElementById('levelText'),

  studyControls: document.getElementById('studyControls'),

  chapterUpload: document.getElementById('chapterUpload'),
  importChapterBtn: document.getElementById('importChapterBtn'),
  downloadJsonBtn: document.getElementById('downloadJsonBtn'),
  downloadCsvBtn: document.getElementById('downloadCsvBtn'),
  adminDoneBtn: document.getElementById('adminDoneBtn'),
  adminMessage: document.getElementById('adminMessage'),

  flashcard: document.getElementById('flashcard'),
  frontWord: document.getElementById('frontWord'),
  frontMeta: document.getElementById('frontMeta'),
  backEnglish: document.getElementById('backEnglish'),
  backUsage: document.getElementById('backUsage'),
  progressText: document.getElementById('progressText'),
  prevBtn: document.getElementById('prevBtn'),
  nextBtn: document.getElementById('nextBtn'),
  flipBtn: document.getElementById('flipBtn'),
  knownBtn: document.getElementById('knownBtn'),
  shuffleBtn: document.getElementById('shuffleBtn'),
  loadMoreBtn: document.getElementById('loadMoreBtn'),

  quizStage: document.getElementById('quizStage'),
  quizChapterPicker: document.getElementById('quizChapterPicker'),
  startQuizBtn: document.getElementById('startQuizBtn'),
  backToStudyBtn: document.getElementById('backToStudyBtn'),
  quizCard: document.getElementById('quizCard'),
  quizProgress: document.getElementById('quizProgress'),
  quizPrompt: document.getElementById('quizPrompt'),
  quizOptions: document.getElementById('quizOptions'),
  quizFeedback: document.getElementById('quizFeedback'),
  nextQuizBtn: document.getElementById('nextQuizBtn'),
  quizResult: document.getElementById('quizResult'),

  adminPanel: document.getElementById('adminPanel'),
};

function loadJsonStorage(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function loadUserChapters() {
  const data = loadJsonStorage(USER_CHAPTERS_KEY, []);
  return Array.isArray(data) ? data : [];
}

function saveUserChapters() {
  localStorage.setItem(USER_CHAPTERS_KEY, JSON.stringify(state.userChapters));
}

function loadSrProgress() {
  const data = loadJsonStorage(SR_PROGRESS_KEY, {});
  return data && typeof data === 'object' ? data : {};
}

function saveSrProgress() {
  localStorage.setItem(SR_PROGRESS_KEY, JSON.stringify(state.srProgress));
}

function loadActivity() {
  const data = loadJsonStorage(ACTIVITY_KEY, { days: {} });
  if (!data || typeof data !== 'object') return { days: {} };
  if (!data.days || typeof data.days !== 'object') return { days: {} };
  return data;
}

function saveActivity() {
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(state.activity));
}

function loadSavedChapterId() {
  return localStorage.getItem(CURRENT_CHAPTER_KEY);
}

function saveCurrentChapterId(chapterId) {
  localStorage.setItem(CURRENT_CHAPTER_KEY, chapterId);
}

function progressKey(chapterId, cardId) {
  return `${chapterId}::${cardId}`;
}

function srLevelFromScore(score) {
  if (score <= 0) return 'new';
  if (score < 3) return 'learning';
  return 'review';
}

function getProgress(chapterId, cardId) {
  return state.srProgress[progressKey(chapterId, cardId)] || { score: 0, dueAt: 0, lastReviewedAt: 0 };
}

function getCardLevel(chapterId, cardId) {
  return srLevelFromScore(getProgress(chapterId, cardId).score);
}

function toLocalDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseLocalDateKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

function recordStudyActivity() {
  const todayKey = toLocalDateKey(new Date());
  state.activity.days[todayKey] = true;
  saveActivity();
}

function getCurrentStreakDays() {
  const days = state.activity.days || {};
  let streak = 0;
  let cursor = new Date();

  while (true) {
    const key = toLocalDateKey(cursor);
    if (!days[key]) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

function applyReviewResult(chapterId, cardId, isSuccess) {
  const key = progressKey(chapterId, cardId);
  const prev = state.srProgress[key] || { score: 0, dueAt: 0, lastReviewedAt: 0 };
  const now = Date.now();

  let score = prev.score;
  if (isSuccess) {
    score = Math.min(6, score + 1);
  } else {
    score = Math.max(0, score - 1);
  }

  const level = srLevelFromScore(score);
  let dueAt = now;

  if (!isSuccess) {
    dueAt = now + 5 * 60 * 1000;
  } else if (level === 'new') {
    dueAt = now + 30 * 60 * 1000;
  } else if (level === 'learning') {
    dueAt = now + (score === 1 ? 10 * 60 * 1000 : 24 * 60 * 60 * 1000);
  } else {
    const days = Math.min(14, 2 + score);
    dueAt = now + days * 24 * 60 * 60 * 1000;
  }

  state.srProgress[key] = { score, dueAt, lastReviewedAt: now };
  saveSrProgress();
  recordStudyActivity();
}

function currentCard() {
  return state.activeCards[state.current];
}

function setMode(mode) {
  state.mode = mode;

  els.tabStudyBtn.classList.toggle('active', mode === MODES.STUDY);
  els.tabQuizBtn.classList.toggle('active', mode === MODES.QUIZ);
  els.tabAdminBtn.classList.toggle('active', mode === MODES.ADMIN);

  els.studyControls.classList.toggle('hidden', mode !== MODES.STUDY);
  els.studyStatsPanel.classList.toggle('hidden', mode !== MODES.STUDY);
  els.flashcard.classList.toggle('hidden', mode !== MODES.STUDY);
  els.quizStage.classList.toggle('hidden', mode !== MODES.QUIZ);
  els.adminPanel.classList.toggle('hidden', mode !== MODES.ADMIN);

  if (mode === MODES.STUDY) render();
}

function setChapterPickerVisible(visible, message) {
  els.chapterPickerPanel.classList.toggle('hidden', !visible);
  if (message) {
    els.chapterMeta.textContent = message;
  }
}

function updateChapterPill() {
  const chapter = state.chapterMap.get(state.currentChapterId);
  els.currentChapterPill.textContent = chapter ? `Chapter: ${chapter.title}` : 'Chapter: -';
}

function prioritizeCards(chapterId, cards) {
  const now = Date.now();
  const ranked = cards.map((card) => {
    const progress = getProgress(chapterId, card.id);
    const level = srLevelFromScore(progress.score);
    const levelRank = level === 'new' ? 0 : level === 'learning' ? 1 : 2;
    const dueAt = progress.dueAt || 0;
    const isDue = dueAt <= now ? 0 : 1;
    const dueDistance = isDue ? dueAt - now : 0;

    return {
      card,
      isDue,
      levelRank,
      dueDistance,
      random: Math.random(),
    };
  });

  ranked.sort((a, b) => {
    if (a.isDue !== b.isDue) return a.isDue - b.isDue;
    if (a.levelRank !== b.levelRank) return a.levelRank - b.levelRank;
    if (a.dueDistance !== b.dueDistance) return a.dueDistance - b.dueDistance;
    return a.random - b.random;
  });

  return ranked.map((x) => x.card);
}

function computeChapterMastery(chapter) {
  let newCount = 0;
  let learningCount = 0;
  let reviewCount = 0;

  for (const card of chapter.cards) {
    const level = getCardLevel(chapter.id, card.id);
    if (level === 'new') newCount += 1;
    else if (level === 'learning') learningCount += 1;
    else reviewCount += 1;
  }

  const total = chapter.cards.length || 1;
  const mastery = Math.round(((reviewCount + learningCount * 0.5) / total) * 100);
  return { newCount, learningCount, reviewCount, mastery };
}

function updateStudyStats() {
  const chapter = state.chapterMap.get(state.currentChapterId);
  if (!chapter) return;

  const streak = getCurrentStreakDays();
  const m = computeChapterMastery(chapter);

  els.streakText.textContent = `Streak: ${streak} day${streak === 1 ? '' : 's'}`;
  els.masteryText.textContent = `Mastery: ${m.mastery}%`;
  els.levelText.textContent = `New ${m.newCount} | Learning ${m.learningCount} | Review ${m.reviewCount}`;
}

function updateProgress() {
  const seen = state.activeCards.length === 0 ? 0 : state.current + 1;
  const chapter = state.chapterMap.get(state.currentChapterId);
  const chapterCount = chapter ? chapter.count : 0;
  els.progressText.textContent = `Card ${seen}/${state.activeCards.length} loaded (${chapterCount} in chapter)`;
}

function setFlipped(value) {
  state.flipped = value;
  els.flashcard.classList.toggle('is-flipped', value);
}

function render() {
  const card = currentCard();
  if (!card) {
    els.frontWord.textContent = 'No cards loaded';
    els.frontMeta.textContent = 'Press "Load 25 More" to begin.';
    els.backEnglish.textContent = '-';
    els.backUsage.textContent = '-';
    updateProgress();
    updateStudyStats();
    return;
  }

  const articleText = card.article ? `${card.article} ` : '';
  const level = getCardLevel(state.currentChapterId, card.id);

  els.frontWord.textContent = `${articleText}${card.word}`;
  els.frontMeta.textContent = `Type: ${card.type || 'vocab'} | Level: ${level}`;
  els.backEnglish.textContent = card.english;
  els.backUsage.textContent = card.usage;

  updateProgress();
  updateStudyStats();
}

function moveCard(delta) {
  if (state.activeCards.length === 0) return;
  state.current = (state.current + delta + state.activeCards.length) % state.activeCards.length;
  setFlipped(false);
  render();
}

function flipCard() {
  setFlipped(!state.flipped);
}

function shuffleActiveCards() {
  for (let i = state.activeCards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.activeCards[i], state.activeCards[j]] = [state.activeCards[j], state.activeCards[i]];
  }
  state.current = 0;
  setFlipped(false);
  render();
}

function loadMoreCards() {
  const loaded = state.activeCards.length;
  if (loaded >= state.allCards.length) return;

  state.activeCards.push(...state.allCards.slice(loaded, loaded + BATCH_SIZE));

  if (state.activeCards.length >= state.allCards.length) {
    els.loadMoreBtn.disabled = true;
    els.loadMoreBtn.textContent = 'All Cards Loaded';
  }

  if (loaded === 0) {
    state.current = 0;
  }

  setFlipped(false);
  render();
}

function rebuildStudyQueue(options = {}) {
  const keepLoadedCount = Boolean(options.keepLoadedCount);
  const loadedCount = keepLoadedCount ? state.activeCards.length : 0;

  state.allCards = prioritizeCards(state.currentChapterId, [...state.allCards]);
  state.activeCards = [];
  state.current = 0;
  els.loadMoreBtn.disabled = false;
  els.loadMoreBtn.textContent = 'Load 25 More';

  if (loadedCount > 0) {
    state.activeCards = state.allCards.slice(0, loadedCount);
    if (loadedCount >= state.allCards.length) {
      els.loadMoreBtn.disabled = true;
      els.loadMoreBtn.textContent = 'All Cards Loaded';
    }
  } else {
    loadMoreCards();
  }
}

function markCurrentKnown() {
  const card = currentCard();
  if (!card) return;

  applyReviewResult(state.currentChapterId, card.id, true);
  rebuildStudyQueue({ keepLoadedCount: true });
  render();
}

function normalizeCard(raw, chapterId, fallbackId) {
  return {
    id: String(raw.id || fallbackId),
    word: String(raw.word || '').trim(),
    article: raw.article ? String(raw.article).trim() : null,
    english: String(raw.english || '').trim(),
    type: raw.type ? String(raw.type).trim() : 'vocab',
    usage: String(raw.usage || '').trim(),
    chapterId,
  };
}

function validateChapterPayload(payload) {
  if (!payload || typeof payload !== 'object') return 'Chapter data must be an object.';
  if (!Array.isArray(payload.cards)) return 'Chapter data needs a cards array.';
  if (!payload.id || !payload.title) return 'Chapter data needs id and title.';
  if (payload.cards.length < 1) return 'Chapter cards array cannot be empty.';

  for (let i = 0; i < payload.cards.length; i += 1) {
    const c = payload.cards[i];
    if (!c.word || !c.english || !c.usage) {
      return `Card ${i + 1} must include word, english, and usage.`;
    }
  }

  return null;
}

function chapterOptionLabel(chapter) {
  return `${chapter.title} (${chapter.count})`;
}

function selectedChapterIdFromPicker() {
  const checked = els.chapterRadioList.querySelector('input[name="studyChapter"]:checked');
  return checked ? checked.value : null;
}

function setSelectedChapterInPicker(chapterId) {
  const input = els.chapterRadioList.querySelector(`input[name="studyChapter"][value="${chapterId}"]`);
  if (input) {
    input.checked = true;
  }
}

function renderChapterControls() {
  els.chapterRadioList.innerHTML = '';
  for (const chapter of state.chapters) {
    const label = document.createElement('label');
    label.className = 'chapter-item';

    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'studyChapter';
    radio.value = chapter.id;
    radio.checked = chapter.id === state.currentChapterId;

    const text = document.createElement('span');
    text.textContent = chapterOptionLabel(chapter);

    label.appendChild(radio);
    label.appendChild(text);
    els.chapterRadioList.appendChild(label);
  }

  els.quizChapterPicker.innerHTML = '';
  for (const chapter of state.chapters) {
    const label = document.createElement('label');
    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.value = chapter.id;
    cb.checked = chapter.id === state.currentChapterId;
    label.appendChild(cb);
    label.append(` ${chapter.title}`);
    els.quizChapterPicker.appendChild(label);
  }

  updateChapterPill();
}

async function loadBuiltInChapters() {
  const response = await fetch('./data/chapters-manifest.json');
  if (!response.ok) throw new Error(`Failed to load chapter manifest (${response.status})`);

  const manifest = await response.json();
  const builtIn = manifest.builtIn || [];
  const loaded = [];

  for (const chapter of builtIn) {
    const chapterRes = await fetch(chapter.file);
    if (!chapterRes.ok) throw new Error(`Failed to load chapter ${chapter.id}`);

    const payload = await chapterRes.json();
    const cards = payload.cards.map((c, i) => normalizeCard(c, chapter.id, `${chapter.id}-${i + 1}`));

    loaded.push({
      id: chapter.id,
      title: chapter.title,
      description: chapter.description,
      count: cards.length,
      source: 'built-in',
      cards,
    });
  }

  return loaded;
}

function addUserChapter(payload) {
  const chapterId = String(payload.id).trim();
  const cards = payload.cards.map((c, i) => normalizeCard(c, chapterId, `${chapterId}-${i + 1}`));

  const chapter = {
    id: chapterId,
    title: String(payload.title).trim(),
    description: String(payload.description || 'Custom uploaded chapter').trim(),
    count: cards.length,
    source: 'user',
    cards,
  };

  const index = state.chapters.findIndex((c) => c.id === chapterId);
  if (index >= 0) {
    state.chapters[index] = chapter;
  } else {
    state.chapters.push(chapter);
  }

  state.userChapters = state.chapters
    .filter((c) => c.source === 'user')
    .map(({ id, title, description, count, cards }) => ({ id, title, description, count, cards }));

  saveUserChapters();
  state.chapterMap = new Map(state.chapters.map((c) => [c.id, c]));
  renderChapterControls();
}

async function loadSelectedChapter() {
  const selected = selectedChapterIdFromPicker();
  if (!selected) return;

  const chapter = state.chapterMap.get(selected);
  if (!chapter) return;

  state.currentChapterId = selected;
  saveCurrentChapterId(selected);

  state.allCards = prioritizeCards(selected, [...chapter.cards]);
  state.activeCards = [];
  state.current = 0;
  setFlipped(false);

  els.chapterMeta.textContent = `${chapter.title}: ${chapter.description}`;
  els.loadMoreBtn.disabled = false;
  els.loadMoreBtn.textContent = 'Load 25 More';

  renderChapterControls();
  loadMoreCards();

  setChapterPickerVisible(false);
  setMode(MODES.STUDY);
}

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function chapterPoolForQuiz(chapterIds) {
  return state.chapters
    .filter((c) => chapterIds.includes(c.id))
    .flatMap((c) => c.cards.map((card) => ({ ...card, chapterTitle: c.title, chapterId: c.id })));
}

function buildQuizQuestions(pool, questionCount = 10) {
  const picks = shuffleArray(pool).slice(0, Math.min(questionCount, pool.length));

  return picks.map((answerCard) => {
    const distractors = shuffleArray(pool.filter((c) => c.id !== answerCard.id))
      .slice(0, 3)
      .map((c) => c.english);

    return {
      prompt: `${answerCard.article ? `${answerCard.article} ` : ''}${answerCard.word}`,
      answer: answerCard.english,
      options: shuffleArray([answerCard.english, ...distractors]),
      chapterTitle: answerCard.chapterTitle,
      chapterId: answerCard.chapterId,
      cardId: answerCard.id,
    };
  });
}

function renderQuizQuestion() {
  const q = state.quiz.questions[state.quiz.index];
  if (!q) return;

  state.quiz.answered = false;
  els.quizCard.classList.remove('hidden');
  els.quizResult.classList.add('hidden');
  els.nextQuizBtn.classList.add('hidden');
  els.quizFeedback.textContent = '';

  els.quizProgress.textContent = `Question ${state.quiz.index + 1}/${state.quiz.questions.length} • ${q.chapterTitle}`;
  els.quizPrompt.textContent = `What is the English meaning of: ${q.prompt}?`;
  els.quizOptions.innerHTML = '';

  for (const option of q.options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quiz-option';
    btn.textContent = option;
    btn.addEventListener('click', () => answerQuiz(option, btn));
    els.quizOptions.appendChild(btn);
  }
}

function answerQuiz(choice, buttonEl) {
  if (state.quiz.answered) return;
  state.quiz.answered = true;

  const q = state.quiz.questions[state.quiz.index];
  const isCorrect = choice === q.answer;

  applyReviewResult(q.chapterId, q.cardId, isCorrect);

  if (isCorrect) {
    state.quiz.score += 1;
    buttonEl.classList.add('correct');
    els.quizFeedback.textContent = 'Correct.';
  } else {
    buttonEl.classList.add('wrong');
    els.quizFeedback.textContent = `Wrong. Correct answer: ${q.answer}`;
    [...els.quizOptions.children].forEach((node) => {
      if (node.textContent === q.answer) node.classList.add('correct');
    });
  }

  [...els.quizOptions.children].forEach((node) => {
    node.disabled = true;
  });

  els.nextQuizBtn.classList.remove('hidden');
}

function nextQuizQuestion() {
  state.quiz.index += 1;
  if (state.quiz.index >= state.quiz.questions.length) {
    finishQuiz();
    return;
  }
  renderQuizQuestion();
}

function finishQuiz() {
  els.quizCard.classList.add('hidden');
  els.quizResult.classList.remove('hidden');
  const total = state.quiz.questions.length;
  const pct = total ? Math.round((state.quiz.score / total) * 100) : 0;
  els.quizResult.textContent = `Score: ${state.quiz.score}/${total} (${pct}%)`;

  if (state.currentChapterId) {
    rebuildStudyQueue({ keepLoadedCount: true });
    updateStudyStats();
  }
}

function startQuiz() {
  const chapterIds = [...els.quizChapterPicker.querySelectorAll('input[type="checkbox"]')]
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);

  if (chapterIds.length === 0) {
    els.quizResult.classList.remove('hidden');
    els.quizResult.textContent = 'Select at least one chapter to start a quiz.';
    els.quizCard.classList.add('hidden');
    return;
  }

  const pool = chapterPoolForQuiz(chapterIds);
  if (pool.length < 4) {
    els.quizResult.classList.remove('hidden');
    els.quizResult.textContent = 'Need at least 4 cards across selected chapters for a quiz.';
    els.quizCard.classList.add('hidden');
    return;
  }

  state.quiz.questions = buildQuizQuestions(pool, 10);
  state.quiz.index = 0;
  state.quiz.score = 0;

  renderQuizQuestion();
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'custom-chapter';
}

function toTitle(slug) {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1))
    .join(' ');
}

function parseCsvLine(line) {
  const values = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  values.push(current);
  return values.map((v) => v.trim());
}

function csvEscape(value) {
  const text = value == null ? '' : String(value);
  if (/[\",\\n]/.test(text)) {
    return `\"${text.replace(/\"/g, '\"\"')}\"`;
  }
  return text;
}

function chapterToCsv(chapter) {
  const lines = [
    `# id: ${chapter.id}`,
    `# title: ${chapter.title}`,
    `# description: ${chapter.description || ''}`,
    'id,word,article,english,type,usage',
  ];

  for (const card of chapter.cards) {
    lines.push(
      [
        csvEscape(card.id),
        csvEscape(card.word),
        csvEscape(card.article || ''),
        csvEscape(card.english),
        csvEscape(card.type || ''),
        csvEscape(card.usage),
      ].join(','),
    );
  }

  return lines.join('\\n');
}

function triggerDownload(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);

  // Safari/WebKit may cancel downloads if revoked immediately.
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}

function downloadCurrentChapterAsJson() {
  const chapter = state.chapterMap.get(state.currentChapterId);
  if (!chapter) {
    els.adminMessage.textContent = 'No active chapter to download.';
    return;
  }

  const payload = {
    id: chapter.id,
    title: chapter.title,
    description: chapter.description,
    cards: chapter.cards.map((card) => ({
      id: card.id,
      word: card.word,
      article: card.article,
      english: card.english,
      type: card.type,
      usage: card.usage,
    })),
  };

  triggerDownload(`${chapter.id}.json`, `${JSON.stringify(payload, null, 2)}\\n`, 'application/json');
  els.adminMessage.textContent = `Downloaded ${chapter.id}.json`;
}

function downloadCurrentChapterAsCsv() {
  const chapter = state.chapterMap.get(state.currentChapterId);
  if (!chapter) {
    els.adminMessage.textContent = 'No active chapter to download.';
    return;
  }

  triggerDownload(`${chapter.id}.csv`, `${chapterToCsv(chapter)}\\n`, 'text/csv;charset=utf-8');
  els.adminMessage.textContent = `Downloaded ${chapter.id}.csv`;
}

function parseCsvChapter(text, fileName) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) {
    throw new Error('CSV file is empty.');
  }

  let id = '';
  let title = '';
  let description = '';

  while (lines.length && lines[0].startsWith('#')) {
    const meta = lines.shift().replace(/^#\s*/, '');
    const idx = meta.indexOf(':');
    if (idx < 0) continue;
    const key = meta.slice(0, idx).trim().toLowerCase();
    const value = meta.slice(idx + 1).trim();
    if (key === 'id') id = value;
    if (key === 'title') title = value;
    if (key === 'description') description = value;
  }

  if (!lines.length) {
    throw new Error('CSV must include a header row.');
  }

  const headers = parseCsvLine(lines.shift()).map((h) => h.toLowerCase());
  const idxMap = Object.fromEntries(headers.map((h, i) => [h, i]));

  if (idxMap.word === undefined || idxMap.english === undefined || idxMap.usage === undefined) {
    throw new Error('CSV headers must include word, english, usage.');
  }

  const cards = lines.map((line, i) => {
    const cols = parseCsvLine(line);
    return {
      id: cols[idxMap.id] || `${id || 'csv'}-${i + 1}`,
      word: cols[idxMap.word] || '',
      article: idxMap.article !== undefined ? cols[idxMap.article] : '',
      english: cols[idxMap.english] || '',
      type: idxMap.type !== undefined ? cols[idxMap.type] : 'vocab',
      usage: cols[idxMap.usage] || '',
    };
  });

  const fallbackId = slugify(fileName || 'csv-chapter');
  return {
    id: id || fallbackId,
    title: title || toTitle(id || fallbackId),
    description: description || 'Imported from CSV.',
    cards,
  };
}

async function importChapterFromFile() {
  const file = els.chapterUpload.files?.[0];
  if (!file) {
    els.adminMessage.textContent = 'Choose a JSON or CSV file first.';
    return;
  }

  try {
    const text = await file.text();
    let payload;

    if (file.name.toLowerCase().endsWith('.csv') || file.type === 'text/csv') {
      payload = parseCsvChapter(text, file.name);
    } else {
      payload = JSON.parse(text);
    }

    const error = validateChapterPayload(payload);
    if (error) {
      els.adminMessage.textContent = `Import failed: ${error}`;
      return;
    }

    addUserChapter(payload);
    els.adminMessage.textContent = `Imported chapter: ${payload.title} (${payload.cards.length} cards).`;
    setSelectedChapterInPicker(payload.id);
    setChapterPickerVisible(true, 'New chapter imported. Load it now if you want to switch.');
  } catch (error) {
    els.adminMessage.textContent = `Import failed: ${error.message}`;
  }
}

function bindEvents() {
  els.prevBtn.addEventListener('click', () => moveCard(-1));
  els.nextBtn.addEventListener('click', () => moveCard(1));
  els.flipBtn.addEventListener('click', flipCard);
  els.knownBtn.addEventListener('click', markCurrentKnown);
  els.shuffleBtn.addEventListener('click', shuffleActiveCards);
  els.loadMoreBtn.addEventListener('click', loadMoreCards);

  els.flashcard.addEventListener('click', flipCard);
  els.flashcard.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      flipCard();
    }
    if (event.key === 'ArrowLeft') moveCard(-1);
    if (event.key === 'ArrowRight') moveCard(1);
  });

  els.tabStudyBtn.addEventListener('click', () => setMode(MODES.STUDY));
  els.tabQuizBtn.addEventListener('click', () => setMode(MODES.QUIZ));
  els.tabAdminBtn.addEventListener('click', () => setMode(MODES.ADMIN));

  els.changeChapterBtn.addEventListener('click', () => setChapterPickerVisible(true));
  els.cancelChapterPickerBtn.addEventListener('click', () => setChapterPickerVisible(false));
  els.switchChapterBtn.addEventListener('click', loadSelectedChapter);

  els.openQuizBtn.addEventListener('click', () => setMode(MODES.QUIZ));
  els.backToStudyBtn.addEventListener('click', () => setMode(MODES.STUDY));

  els.importChapterBtn.addEventListener('click', importChapterFromFile);
  els.downloadJsonBtn.addEventListener('click', downloadCurrentChapterAsJson);
  els.downloadCsvBtn.addEventListener('click', downloadCurrentChapterAsCsv);
  els.adminDoneBtn.addEventListener('click', () => setMode(MODES.STUDY));

  els.startQuizBtn.addEventListener('click', startQuiz);
  els.nextQuizBtn.addEventListener('click', nextQuizQuestion);
}

async function init() {
  const builtIn = await loadBuiltInChapters();
  state.chapters = [...builtIn, ...state.userChapters.map((x) => ({ ...x, source: 'user' }))];
  state.chapterMap = new Map(state.chapters.map((c) => [c.id, c]));

  if (!state.chapters.length) {
    throw new Error('No chapters available.');
  }

  const saved = loadSavedChapterId();
  state.currentChapterId = state.chapterMap.has(saved) ? saved : state.chapters[0].id;

  renderChapterControls();
  bindEvents();

  setSelectedChapterInPicker(state.currentChapterId);
  await loadSelectedChapter();

  if (!saved) {
    setChapterPickerVisible(true, 'Select your chapter once, then click "Load Chapter".');
  }
}

init().catch((error) => {
  els.progressText.textContent = 'Could not load cards.';
  els.frontWord.textContent = 'Load error';
  els.frontMeta.textContent = error.message;
});
