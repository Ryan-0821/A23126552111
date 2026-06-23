/**
 * Custom hook for computing priority-ranked notifications.
 * Uses the same weighting algorithm as Stage 1:
 * Priority = typeWeight * multiplier + recencyTimestamp
 */

import { useMemo } from 'react';
import { Log } from '../utils/logger.js';

const TYPE_WEIGHT = {
  Placement: 3,
  Result: 2,
  Event: 1,
};

function calculatePriorityScore(notification) {
  const weight = TYPE_WEIGHT[notification.Type] || 0;
  const timestamp = new Date(notification.Timestamp).getTime();
  return weight * 1e13 + timestamp;
}

/**
 * Returns the top N priority notifications from a given list.
 * @param {Array} notifications - Array of notification objects
 * @param {number} topN - Number of top notifications to return
 * @returns {Array} Sorted priority notifications (highest first)
 */
export function usePriorityNotifications(notifications, topN = 10) {
  const priorityNotifications = useMemo(() => {
    if (!notifications || notifications.length === 0) return [];

    const scored = notifications.map((n) => ({
      ...n,
      priorityScore: calculatePriorityScore(n),
    }));

    scored.sort((a, b) => b.priorityScore - a.priorityScore);

    const result = scored.slice(0, topN);

    Log('frontend', 'debug', 'hook', `Computed top ${topN} priority notifications from ${notifications.length} total`);

    return result;
  }, [notifications, topN]);

  return priorityNotifications;
}
