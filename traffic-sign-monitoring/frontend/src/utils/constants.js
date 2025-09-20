//====================================
// frontend/src/utils/constants.js
// ====================================
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
  },
  DETECTION: {
    PROCESS: '/detection/process',
    HISTORY: '/detection/history',
    STATS: '/detection/stats',
    DELETE: '/detection',
  },
  EXPORT: {
    EXCEL: '/export/excel',
    PDF: '/export/pdf',
  },
};

export const DAMAGE_TYPES = {
  SCRATCHED: 'scratched',
  FADED: 'faded',
  GRAFFITI: 'graffiti',
  WEATHERED: 'weathered',
  OBSTRUCTED: 'obstructed',
  GENERAL_DAMAGE: 'general_damage',
  NONE: 'none',
};

export const DAMAGE_TYPE_LABELS = {
  [DAMAGE_TYPES.SCRATCHED]: 'Scratched',
  [DAMAGE_TYPES.FADED]: 'Faded',
  [DAMAGE_TYPES.GRAFFITI]: 'Graffiti',
  [DAMAGE_TYPES.WEATHERED]: 'Weathered',
  [DAMAGE_TYPES.OBSTRUCTED]: 'Obstructed',
  [DAMAGE_TYPES.GENERAL_DAMAGE]: 'General Damage',
  [DAMAGE_TYPES.NONE]: 'No Damage',
};

export const FILE_CONSTRAINTS = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'image/jpg', 'image/bmp'],
};

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  MAX_PAGE_SIZE: 50,
};