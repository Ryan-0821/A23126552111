/**
 * NotificationsPage - displays all notifications with pagination and filtering.
 * Distinguishes new vs viewed notifications using localStorage persistence.
 */

import { useState, useEffect } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  CircularProgress,
  Divider,
  Pagination,
  Stack,
  Typography,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import DoneAllIcon from '@mui/icons-material/DoneAll';

import { NotificationCard } from '../components/NotificationCard.jsx';
import { NotificationFilter } from '../components/NotificationFilter.jsx';
import { useNotifications } from '../hooks/useNotifications.js';
import { useViewedNotifications } from '../hooks/useViewedNotifications.js';
import { Log } from '../utils/logger.js';

export function NotificationsPage() {
  const [filter, setFilter] = useState('All');
  const [page, setPage] = useState(1);

  const { notifications, totalPages, loading, error } = useNotifications({
    page,
    limit: 10,
    notificationType: filter,
  });

  const { markAsViewed, markAllAsViewed, isViewed, unreadCount } = useViewedNotifications();

  const currentUnread = unreadCount(notifications);

  useEffect(() => {
    Log('frontend', 'info', 'page', `NotificationsPage mounted - filter: ${filter}, page: ${page}`);
  }, []);

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
    setPage(1);
    Log('frontend', 'info', 'page', `Filter changed to ${newFilter}, reset to page 1`);
  };

  const handlePageChange = (_event, newPage) => {
    setPage(newPage);
    Log('frontend', 'debug', 'page', `Page changed to ${newPage}`);
  };

  const handleMarkAllRead = () => {
    const ids = notifications.map((n) => n.ID);
    markAllAsViewed(ids);
    Log('frontend', 'info', 'page', `Marked all ${ids.length} visible notifications as read`);
  };

  return (
    <Box sx={{ maxWidth: 720, mx: 'auto', px: 2, py: 4 }}>
      {/* Header */}
      <Stack direction="row" alignItems="center" spacing={1.5} mb={3}>
        <Badge badgeContent={currentUnread} color="error" max={99}>
          <NotificationsIcon sx={{ fontSize: 28 }} />
        </Badge>
        <Typography variant="h5" fontWeight={700} sx={{ flexGrow: 1 }}>
          All Notifications
        </Typography>
        {currentUnread > 0 && (
          <Button
            size="small"
            startIcon={<DoneAllIcon />}
            onClick={handleMarkAllRead}
            variant="outlined"
          >
            Mark all read
          </Button>
        )}
      </Stack>

      <Divider sx={{ mb: 3 }} />

      {/* Filter */}
      <Box sx={{ marginBottom: 3 }}>
        <NotificationFilter value={filter} onChange={handleFilterChange} />
      </Box>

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
      {!loading && !error && notifications.length === 0 && (
        <Alert severity="info">No notifications found.</Alert>
      )}

      {/* Notification List */}
      {!loading && !error && notifications.length > 0 && (
        <Stack spacing={1.5}>
          {notifications.map((n) => (
            <NotificationCard
              key={n.ID}
              notification={n}
              isViewed={isViewed(n.ID)}
              onView={markAsViewed}
            />
          ))}
        </Stack>
      )}

      {/* Pagination */}
      {!loading && !error && totalPages > 1 && (
        <Box display="flex" justifyContent="center" mt={4}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            shape="rounded"
          />
        </Box>
      )}
    </Box>
  );
}
