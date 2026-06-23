/**
 * Custom hook for fetching and managing notifications state.
 * Handles pagination, filtering, loading states, and error handling.
 */

import { useState, useEffect, useCallback } from 'react';
import { fetchNotifications } from '../api/notifications.js';
import { Log } from '../utils/logger.js';

const DEFAULT_LIMIT = 10;

export function useNotifications({ page = 1, limit = DEFAULT_LIMIT, notificationType = 'All' } = {}) {
  const [notifications, setNotifications] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await Log('frontend', 'debug', 'hook', `useNotifications: loading page=${page}, limit=${limit}, type=${notificationType}`);

      const data = await fetchNotifications({ page, limit, notificationType });
      setNotifications(data.notifications);
      setTotal(data.total);

      await Log('frontend', 'info', 'hook', `useNotifications: loaded ${data.notifications.length} notifications`);
    } catch (err) {
      const errMsg = err.message || 'Unknown error';
      setError(errMsg);
      await Log('frontend', 'error', 'hook', `useNotifications: failed to load - ${errMsg}`);
    } finally {
      setLoading(false);
    }
  }, [page, limit, notificationType]);

  useEffect(() => {
    load();
  }, [load]);

  const totalPages = Math.ceil(total / limit) || 1;

  const refetch = () => {
    load();
  };

  return { notifications, total, totalPages, loading, error, refetch };
}
