/**
 * Custom hook to track which notifications have been viewed.
 * Uses localStorage for persistence across sessions.
 */

import { useState, useCallback } from 'react';
import { Log } from '../utils/logger.js';

const STORAGE_KEY = 'viewed_notifications';

function getViewedFromStorage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

function saveViewedToStorage(viewedIds) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(viewedIds));
  } catch {
    // Storage full or unavailable
  }
}

export function useViewedNotifications() {
  const [viewedIds, setViewedIds] = useState(getViewedFromStorage);

  const markAsViewed = useCallback((notificationId) => {
    setViewedIds((prev) => {
      if (prev.includes(notificationId)) return prev;
      const updated = [...prev, notificationId];
      saveViewedToStorage(updated);
      Log('frontend', 'debug', 'state', `Notification marked as viewed: ${notificationId}`);
      return updated;
    });
  }, []);

  const markAllAsViewed = useCallback((notificationIds) => {
    setViewedIds((prev) => {
      const newIds = notificationIds.filter((id) => !prev.includes(id));
      if (newIds.length === 0) return prev;
      const updated = [...prev, ...newIds];
      saveViewedToStorage(updated);
      Log('frontend', 'info', 'state', `Marked ${newIds.length} notifications as viewed`);
      return updated;
    });
  }, []);

  const isViewed = useCallback(
    (notificationId) => viewedIds.includes(notificationId),
    [viewedIds]
  );

  const unreadCount = useCallback(
    (notifications) => notifications.filter((n) => !viewedIds.includes(n.ID)).length,
    [viewedIds]
  );

  return { viewedIds, markAsViewed, markAllAsViewed, isViewed, unreadCount };
}
