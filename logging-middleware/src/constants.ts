export const LOG_API_URL = 'http://4.224.186.213/evaluation-service/logs';

export const VALID_STACKS = ['backend', 'frontend'] as const;
export type Stack = (typeof VALID_STACKS)[number];

export const VALID_LEVELS = ['debug', 'info', 'warn', 'error', 'fatal'] as const;
export type Level = (typeof VALID_LEVELS)[number];

export const SHARED_PACKAGES = ['auth', 'config', 'middleware', 'utils'] as const;

export const BACKEND_PACKAGES = [
  'cache',
  'controller',
  'cron_job',
  'db',
  'domain',
  'handler',
  'repository',
  'route',
  'service',
] as const;

export const FRONTEND_PACKAGES = [
  'api',
  'component',
  'hook',
  'page',
  'state',
  'style',
] as const;

export const VALID_PACKAGES = {
  backend: [...SHARED_PACKAGES, ...BACKEND_PACKAGES],
  frontend: [...SHARED_PACKAGES, ...FRONTEND_PACKAGES],
} as const;

export type SharedPackage = (typeof SHARED_PACKAGES)[number];
export type BackendPackage = (typeof BACKEND_PACKAGES)[number];
export type FrontendPackage = (typeof FRONTEND_PACKAGES)[number];
export type Package = SharedPackage | BackendPackage | FrontendPackage;
