/**
 * Notifications API module.
 */

import axios from 'axios';
import { getAuthToken } from '../config/auth.js';
import { Log } from '../utils/logger.js';

const BASE_URL = '/evaluation-service/notifications';

export async function fetchNotifications({ page, limit, notificationType } = {}) {
  const token = await getAuthToken();

  const params = {};
  if (page) params.page = page;
  if (limit) params.limit = limit;
  if (notificationType && notificationType !== 'All') {
    params.notification_type = notificationType;
  }

  try {
    await Log('frontend', 'info', 'api', `Fetching notifications - page: ${page || 1}, limit: ${limit || 'default'}, type: ${notificationType || 'All'}`);

    const response = await axios.get(BASE_URL, {
      params,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = response.data;
    await Log('frontend', 'info', 'api', `Successfully fetched ${data.notifications?.length || 0} notifications`);

    return {
      notifications: data.notifications || [],
      total: data.total || data.notifications?.length || 0,
    };
  } catch (error) {
    const errMsg = error.response?.data?.message || error.message;
    const status = error.response?.status;
    await Log('frontend', 'error', 'api', `Failed to fetch notifications (HTTP ${status}): ${errMsg}`);
    throw new Error(errMsg);
  }
}
