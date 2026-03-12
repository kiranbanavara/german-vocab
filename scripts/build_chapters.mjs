import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname);
const dataDir = resolve(root, 'data');
mkdirSync(dataDir, { recursive: true });

const base = JSON.parse(readFileSync(resolve(dataDir, 'vocab-b2-500.json'), 'utf8'));

const chapterConfigs = [
  {
    id: 'work-career',
    title: 'Work & Career',
    description: 'Professional communication, tasks, productivity, and workplace topics.',
    themePrefix: 'Im Berufsleben',
  },
  {
    id: 'daily-life',
    title: 'Daily Life & Travel',
    description: 'Everyday routines, logistics, services, travel, and practical communication.',
    themePrefix: 'Im Alltag',
  },
  {
    id: 'society-culture',
    title: 'Society & Culture',
    description: 'Society, media, policy, values, and social interactions.',
    themePrefix: 'In der Gesellschaft',
  },
];

function themedUsage(themePrefix, usage) {
  if (usage.startsWith(themePrefix)) return usage;
  return `${themePrefix} gilt: ${usage}`;
}

for (const cfg of chapterConfigs) {
  const cards = base.map((entry, idx) => ({
    ...entry,
    id: `${cfg.id}-${idx + 1}`,
    usage: themedUsage(cfg.themePrefix, entry.usage),
    chapterId: cfg.id,
  }));

  writeFileSync(
    resolve(dataDir, `chapter-${cfg.id}.json`),
    JSON.stringify({
      id: cfg.id,
      title: cfg.title,
      description: cfg.description,
      count: cards.length,
      cards,
    }, null, 2) + '\n',
    'utf8',
  );
}

writeFileSync(
  resolve(dataDir, 'chapters-manifest.json'),
  JSON.stringify({
    builtIn: chapterConfigs.map((cfg) => ({
      id: cfg.id,
      title: cfg.title,
      description: cfg.description,
      count: 500,
      file: `./data/chapter-${cfg.id}.json`,
      source: 'built-in',
    })),
  }, null, 2) + '\n',
  'utf8',
);

console.log(`Built ${chapterConfigs.length} themed chapters.`);
