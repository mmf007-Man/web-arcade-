/**
 * scripts/catalog.js
 *
 * 각 게임 index.js의 `export const meta` 값을 읽어 games/catalog.json을 갱신합니다.
 * 라운지가 게임 코드를 받지 않고도 목록을 그릴 수 있게 하기 위한 파일입니다.
 * (같은 규칙을 scripts/server.py에도 구현해 두었으므로 고칠 때 함께 맞춥니다)
 */

import fs from 'fs';
import path from 'path';

const META_BLOCK = /^export const meta = \{\r?\n([\s\S]*?)\r?\n\};/m;
const META_FIELD = /^[ \t]*(\w+)[ \t]*:[ \t]*(?:'((?:[^'\\\r\n]|\\.)*)'|"((?:[^"\\\r\n]|\\.)*)"|(true|false))/gm;

// 게임 코드를 실행하지 않고 글자로만 읽는다. 읽지 못하면 null (라운지가 게임을 직접 받아 확인함)
function readMeta(gamesDir, id) {
  const block = META_BLOCK.exec(fs.readFileSync(path.join(gamesDir, id, 'index.js'), 'utf-8'));
  if (!block) return null;

  const meta = {};
  for (const [, key, single, double, flag] of block[1].matchAll(META_FIELD)) {
    meta[key] = flag ? flag === 'true' : (single ?? double).replace(/\\(.)/g, '$1');
  }
  return meta.id === id && meta.title ? meta : null;
}

export function syncCatalog(gamesDir, gameIds) {
  const catalog = gameIds.map((id) => readMeta(gamesDir, id)).filter(Boolean);
  const catalogPath = path.join(gamesDir, 'catalog.json');
  const newContent = JSON.stringify(catalog, null, 2) + '\n';
  const currentContent = fs.existsSync(catalogPath) ? fs.readFileSync(catalogPath, 'utf-8') : '';

  const isChanged = currentContent.replace(/\r\n/g, '\n') !== newContent;
  if (isChanged) fs.writeFileSync(catalogPath, newContent, 'utf-8');
  return { catalog, isChanged };
}
