import assert from 'node:assert/strict';
import test from 'node:test';
import { updateWriting } from './writing.mjs';

const before = 'First paragraph.\n\n<!-- WRITING:START -->';
const after = '<!-- WRITING:END -->\n\nLast paragraph.\n';
const readme = before + '\nold list\n' + after;
const post = {
  title: '博客简介',
  date: '2026-11-13',
  url: 'https://kmiao03.github.io/post/bo-ke-jian-jie.html',
  lang: 'zh-CN',
};

test('refreshes only the marked section and keeps the five newest entries in feed order', () => {
  const rows = Array.from({ length: 6 }, (_, i) => ({
    ...post, title: 'Post ' + i, lang: 'en', date: '2026-11-' + (20 - i),
  }));
  const next = updateWriting(readme, rows);
  assert.ok(next.startsWith(before) && next.endsWith(after));
  assert.deepEqual(next.match(/Post \d/g), ['Post 0', 'Post 1', 'Post 2', 'Post 3', 'Post 4']);
  assert.match(next, /lang="en">Post 0/);
  assert.doesNotMatch(next, /<samp>EN<\/samp>/);
  assert.equal(updateWriting(next, rows), next);
});

test('handles an empty blog, Chinese titles, Windows line endings and HTML characters', () => {
  assert.equal(updateWriting(readme, []), before + '\n' + after);
  const title = post.title + ' &\n <a> <!-- WRITING:END -->';
  const next = updateWriting(readme.replaceAll('\n', '\r\n'), [{ ...post, title }]);
  assert.match(next, /博客简介 &amp; &lt;a&gt; &lt;!-- WRITING:END --&gt;/);
  assert.match(next, /lang="zh-CN">博客简介/);
  assert.doesNotMatch(next, /<samp>ZH<\/samp>/);
  assert.doesNotMatch(next, /(?<!\r)\n/);
  assert.doesNotThrow(() => updateWriting(next, [post]));
});

test('rejects invalid feed data, external links and damaged markers', () => {
  for (const changed of [
    { title: '  ' }, { date: '2026-02-31' }, { lang: '<script>' },
    { url: 'javascript:alert(1)' }, { url: 'https://kmiao03.github.io.example.com/' },
    { url: 'https://elsewhere@example.org/' },
  ]) {
    assert.throws(() => updateWriting(readme, [{ ...post, ...changed }]));
  }
  assert.throws(() => updateWriting(readme, { error: true }));
  for (const bad of [before, after, after + before, readme + readme]) {
    assert.throws(() => updateWriting(bad, [post]));
  }
});
