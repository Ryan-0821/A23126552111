/**
 * Frontend logging utility.
 * Sends logs to the evaluation service API.
 */

import axios from 'axios';
import { getAuthToken } from '../config/auth.js';

const LOG_API_URL = '/evaluation-service/logs';

export async function Log(stack, level, pkg, message) {
  try {
    const token = await getAuthToken();
    const response = await axios.post(
      LOG_API_URL,
      { stack, level, package: pkg, message },
      {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      }
    );
    return response.data;
  } catch (error) {
    return null;
  }
}
