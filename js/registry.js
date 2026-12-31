/**
 * Game Registry Engine
 *
 * 첫 화면에서는 게임 정보만 모은 `games/catalog.json`을 읽고,
 * 게임 코드는 사용자가 게임에 들어갈 때 Native ES Module dynamic import(`import()`)로 받습니다.
 * 별도의 번들/빌드 단계 없이 소스 코드 변경 사항이 실시간으로 즉시 반영됩니다.
 */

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
      const module = await import(`../games/${id}/index.js?t=${Date.now()}`);
      if (!module.meta || !module.Game) throw new Error(`meta 또는 Game이 없는 게임입니다: ${id}`);
      this.gamesMap.set(id, { id, meta: module.meta, GameClass: module.Game });
    }
    return this.gamesMap.get(id);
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
