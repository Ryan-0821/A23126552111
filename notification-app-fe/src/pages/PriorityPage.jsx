/**
 * PriorityPage - displays top N priority-ranked notifications.
 * Users can choose N (5, 10, 15, 20) and filter by notification type.
 * Priority is determined by type weight (Placement > Result > Event) + recency.
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  Stack,
  Typography,
  Chip,
} from '@mui/material';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';

import { NotificationCard } from '../components/NotificationCard.jsx';
import { NotificationFilter } from '../components/NotificationFilter.jsx';
import { TopNSelector } from '../components/TopNSelector.jsx';
import { fetchNotifications } from '../api/notifications.js';
import { usePriorityNotifications } from '../hooks/usePriorityNotifications.js';
import { useViewedNotifications } from '../hooks/useViewedNotifications.js';
import { Log } from '../utils/logger.js';

export function PriorityPage() {
  const [topN, setTopN] = useState(10);
  const [filter, setFilter] = useState('All');
  const [allNotifications, setAllNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const priorityNotifications = usePriorityNotifications(allNotifications, topN);
  const { markAsViewed, isViewed } = useViewedNotifications();

  // Fetch multiple pages to get enough notifications for priority ranking
  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      await Log('frontend', 'info', 'page', `PriorityPage: fetching notifications for ranking, filter=${filter}`);

      // Fetch up to 5 pages (50 notifications max) for ranking
      const allResults = [];
      for (let page = 1; page <= 5; page++) {
        const data = await fetchNotifications({ page, limit: 10, notificationType: filter });
        allResults.push(...data.notifications);
        // If we got fewer than 10, there are no more pages
        if (data.notifications.length < 10) break;
      }

      setAllNotifications(allResults);
      await Log('frontend', 'info', 'page', `PriorityPage: fetched ${allResults.length} total notifications for ranking`);
    } catch (err) {
      setError(err.message || 'Unknown error');
      await Log('frontend', 'error', 'page', `PriorityPage: failed - ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    Log('frontend', 'info', 'page', `Priority filter changed to ${newFilter}`);
  };

  const handleTopNChange = (newN) => {
    setTopN(newN);
    Log('frontend', 'info', 'page', `Priority top N changed to ${newN}`);
  };

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: 2, py: 4 }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <PriorityHighIcon sx={{ fontSize: 28 }} color="error" />
        <Typography variant="h5" fontWeight={700} sx={{ flexGrow: 1 }}>
          Priority Inbox
        </Typography>
        <Chip
          label={`Showing top ${topN}`}
          color="primary"
          variant="outlined"
          size="small"
        />
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Controls */}
      <Stack direction="row" spacing={2} alignItems="center" mb={3} flexWrap="wrap">
        <NotificationFilter value={filter} onChange={handleFilterChange} />
        <TopNSelector value={topN} onChange={handleTopNChange} />
      </Stack>

      <Typography variant="body2" color="text.secondary" mb={2}>
        Priority ranking: Placement (highest) &gt; Result &gt; Event, then by most recent.
      </Typography>

      {/* Loading State */}
      {loading && (
        <Box display="flex" justifyContent="center" py={6}>
          <CircularProgress />
        </Box>
      )}

      {/* Error State */}
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Failed to load notifications: {error}
        </Alert>
      )}

      {/* Empty State */}
      {!loading && !error && priorityNotifications.length === 0 && (
        <Alert severity="info">No notifications to rank.</Alert>
      )}

      {/* Priority Notification List */}
      {!loading && !error && priorityNotifications.length > 0 && (
        <Stack spacing={1.5}>
          {priorityNotifications.map((n, index) => (
            <Box key={n.ID} sx={{ position: 'relative' }}>
              <Chip
                label={`#${index + 1}`}
                size="small"
                color="warning"
                sx={{
                  position: 'absolute',
                  top: 8,
                  right: 8,
                  zIndex: 1,
                  fontWeight: 700,
                }}
              />
              <NotificationCard
                notification={n}
                isViewed={isViewed(n.ID)}
                onView={markAsViewed}
              />
            </Box>
          ))}
        </Stack>
      )}
    </Box>
  );
}
