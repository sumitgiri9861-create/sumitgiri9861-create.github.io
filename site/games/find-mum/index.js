// Entry kept for exhibition.js: Find Mum now runs on the shared cartoon game host.
import { launchGame } from '../../scripts/games/game-host.js';
import game from '../../scripts/games/find-mum.js';

const STORAGE_KEY = 'sumit_find_mum_missions_v2';

export function readCompletedMissions() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function launchFindMum(triggerEl, rootPrefix = '') {
  return launchGame('find-mum', triggerEl, rootPrefix, game);
}
