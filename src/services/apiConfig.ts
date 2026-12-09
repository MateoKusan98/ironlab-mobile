/**
 * The backend base URL. Lives in its own module because api.ts and log.service.ts
 * both need it and already import each other (log.service sends through a bare
 * client so a failed log call can't recurse into the main client's error logging).
 *
 * 3020 is the backend's own default PORT (ironlab-backend/.env.example).
 */
export const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3020/api';
