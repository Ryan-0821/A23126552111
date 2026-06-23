import axios from 'axios';
import { getAuthToken } from './auth.js';
import {
  LOG_API_URL,
  VALID_STACKS,
  VALID_LEVELS,
  VALID_PACKAGES,
  type Stack,
  type Level,
  type Package,
} from './constants.js';

interface LogResponse {
  logID: string;
  message: string;
}

function validate(stack: string, level: string, pkg: string): void {
  if (!VALID_STACKS.includes(stack as Stack)) {
    throw new Error(
      `Invalid stack: "${stack}". Must be one of: ${VALID_STACKS.join(', ')}`
    );
  }

  if (!VALID_LEVELS.includes(level as Level)) {
    throw new Error(
      `Invalid level: "${level}". Must be one of: ${VALID_LEVELS.join(', ')}`
    );
  }

  const validPackagesForStack = VALID_PACKAGES[stack as Stack];
  if (!validPackagesForStack.includes(pkg as any)) {
    throw new Error(
      `Invalid package: "${pkg}" for stack "${stack}". Must be one of: ${validPackagesForStack.join(', ')}`
    );
  }
}

export async function Log(
  stack: Stack,
  level: Level,
  pkg: Package,
  message: string
): Promise<LogResponse | null> {
  validate(stack, level, pkg);

  const token = getAuthToken();

  try {
    const response = await axios.post<LogResponse>(
      LOG_API_URL,
      {
        stack,
        level,
        package: pkg,
        message,
      },
      {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );

    return response.data;
  } catch (error: unknown) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const msg = error.response?.data?.message || error.message;
      if (typeof process !== 'undefined' && process.stderr) {
        process.stderr.write(
          `[LoggingMiddleware] Failed to send log (HTTP ${status}): ${msg}\n`
        );
      }
    }
    return null;
  }
}
