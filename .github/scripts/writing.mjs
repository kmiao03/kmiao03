import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const site = 'https://kmiao03.github.io';
const start = '<!-- WRITING:START -->';
const end = '<!-- WRITING:END -->';

function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function entry({ title, url, date, lang }) {
  const link = new URL(url);
  if (link.origin !== site || link.protocol !== 'https:' || link.username || link.password) {
    throw new Error('Expected a link to the personal site');
  }
  if (typeof title !== 'string' || !title.trim() || !['en', 'zh-CN'].includes(lang)
      || !/^\d{4}-\d{2}-\d{2}$/.test(date) || !new Date(date).toISOString().startsWith(date)) {
    throw new Error('Invalid writing entry');
  }
  const label = escapeHtml(title.trim().replace(/\s+/g, ' '));
  const anchor = `<a href="${escapeHtml(link.href)}" lang="${lang}">${label}</a>`;
  return `  <samp>${date}</samp> &nbsp; ${anchor}`;
}

export function updateWriting(readme, posts) {
  const left = readme.indexOf(start);
  const right = readme.indexOf(end);
  if (left < 0 || right < left || left !== readme.lastIndexOf(start) || right !== readme.lastIndexOf(end)) {
    throw new Error('Expected one pair of WRITING markers');
  }
  if (!Array.isArray(posts)) throw new Error('Expected a list of posts');
  const eol = readme.includes('\r\n') ? '\r\n' : '\n';
  const rows = posts.slice(0, 5).map(entry);
  const list = rows.length ? ['<p>', rows.join('<br>' + eol), '</p>'] : [];
  return [readme.slice(0, left + start.length), ...list, readme.slice(right)].join(eol);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const file = new URL('../../README.md', import.meta.url);
  const readme = await readFile(file, 'utf8');
  const response = await fetch(site + '/writing.json', {
    redirect: 'error',
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Writing feed returned HTTP ${response.status}`);
  const next = updateWriting(readme, await response.json());
  if (next !== readme) await writeFile(file, next);
}
