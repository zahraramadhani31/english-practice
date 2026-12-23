// Pencarian unit. Unit dianggap siap kalau materinya sudah ada.
import units from './units.json';
import { grammar } from './grammar/index.js';
import { listening } from './listening/index.js';
import { speaking } from './speaking/index.js';
import { vocabulary } from './vocabulary/index.js';

export const getUnit = (unitId) => units.find((unit) => unit.id === unitId);
export const getLevelUnits = (level) => units.filter((unit) => unit.level === level);
export const isUnitReady = (unit) => [vocabulary, grammar, listening, speaking].some((content) => unit.id in content);
