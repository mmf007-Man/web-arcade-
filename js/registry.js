/**
 * Game Registry Engine
 *
 * 첫 화면에서는 게임 정보만 모은 `games/catalog.json`을 읽고,
 * 게임 코드는 사용자가 게임에 들어갈 때 Native ES Module dynamic import(`import()`)로 받습니다.
 * 별도의 번들/빌드 단계 없이 소스 코드 변경 사항이 실시간으로 즉시 반영됩니다.
 */

// 코드에서 불러오는 다른 파일: import … from './a.js', import('./a.js'), new URL('./style.css', import.meta.url)
const LINKED_FILE = /(?:\bfrom|\bimport|\bURL\()\s*\(?\s*['"](\.{1,2}\/[^'"?]+\.(?:js|css))['"]/g;

export class GameRegistry {
  constructor() {
    this.gamesMap = new Map(); // 받아 둔 게임 (다시 들어갈 때 재사용)
    this.catalog = null;
  }

  // 라운지에 그릴 게임 정보(meta) 목록
  async loadCatalog() {
    if (this.catalog) return this.catalog;

    const [ids, metas] = await Promise.all([
      this._fetchList('manifest.json'),
      this._fetchList('catalog.json')
    ]);
    const metaById = new Map(metas.map((meta) => [meta.id, meta]));
    const gameIds = ids.length > 0 ? ids : Array.from(metaById.keys());

    // 정보 파일에 아직 없는 게임(방금 추가한 게임 등)만 게임 코드에서 직접 읽음
    const found = await Promise.all(gameIds.map(async (id) => {
      if (metaById.has(id)) return metaById.get(id);
      try {
        return (await this.loadGame(id)).meta;
      } catch (err) {
        console.error(`[Arcade Registry] Failed to load game module: ${id}`, err);
        return null;
      }
    }));

    this.catalog = found.filter(Boolean);
    return this.catalog;
  }

  // 게임 하나의 코드를 받음. 실패하면 예외를 던지고, 다시 부르면 새로 시도함
  async loadGame(id) {
    if (!this.gamesMap.has(id)) {
      const entry = new URL(`../games/${id}/index.js`, import.meta.url).href;
      await this._refreshFiles(entry);
      const module = await import(`${entry}?t=${Date.now()}`);
      if (!module.meta || !module.Game) throw new Error(`meta 또는 Game이 없는 게임입니다: ${id}`);
      this.gamesMap.set(id, { id, meta: module.meta, GameClass: module.Game });
    }
    return this.gamesMap.get(id);
  }

  // 게임이 쓰는 파일이 최신인지 서버에 확인해 브라우저 캐시를 맞춤. 바뀐 파일만 새로 받음.
  // 배포 직후 새 index.js가 캐시에 남은 예전 파일을 불러와 게임이 열리지 않는 것을 막음
  async _refreshFiles(url, seen = new Set()) {
    if (seen.has(url)) return;
    seen.add(url);
    try {
      const response = await fetch(url, { cache: 'no-cache' });
      const isStored = !/no-store/.test(response.headers.get('Cache-Control') || '');
      if (!response.ok || !isStored || !url.endsWith('.js')) return;
      const code = await response.text();
      const files = [...code.matchAll(LINKED_FILE)].map(([, path]) => new URL(path, url).href);
      await Promise.all(files.map((file) => this._refreshFiles(file, seen)));
    } catch (err) {
      // 확인하지 못해도 게임은 그대로 불러옴
    }
  }

  async _fetchList(fileName) {
    try {
      const response = await fetch(`./games/${fileName}?t=${Date.now()}`, { cache: 'no-store' });
      if (response.ok) return await response.json();
      console.warn(`[Arcade Registry] ${fileName} 응답 오류: ${response.status}`);
    } catch (err) {
      console.warn(`[Arcade Registry] ${fileName} 읽기 실패:`, err);
    }
    return [];
  }
}

export const gameRegistry = new GameRegistry();
