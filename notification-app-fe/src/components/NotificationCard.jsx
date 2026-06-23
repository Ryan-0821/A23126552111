/**
 * NotificationCard component - displays a single notification with type badge and viewed state.
 */

import { Card, CardContent, Chip, Stack, Typography, Box } from '@mui/material';
import WorkIcon from '@mui/icons-material/Work';
import AssessmentIcon from '@mui/icons-material/Assessment';
import EventIcon from '@mui/icons-material/Event';
import FiberNewIcon from '@mui/icons-material/FiberNew';

const typeConfig = {
  Placement: { icon: <WorkIcon fontSize="small" />, color: 'primary' },
  Result: { icon: <AssessmentIcon fontSize="small" />, color: 'secondary' },
  Event: { icon: <EventIcon fontSize="small" />, color: 'success' },
};

export function NotificationCard({ notification, isViewed, onView }) {
  const { Type, Message, Timestamp, ID } = notification;
  const config = typeConfig[Type] || { icon: null, color: 'default' };

  const handleClick = () => {
    if (!isViewed && onView) {
      onView(ID);
    }
  };

  const formattedTime = new Date(Timestamp).toLocaleString();

  return (
    <Card
      onClick={handleClick}
      sx={{
        cursor: 'pointer',
        opacity: isViewed ? 0.75 : 1,
        borderLeft: isViewed ? '4px solid transparent' : '4px solid',
        borderLeftColor: isViewed ? 'transparent' : `${config.color}.main`,
        transition: 'all 0.2s ease',
        '&:hover': {
          boxShadow: 3,
          transform: 'translateY(-1px)',
        },
      }}
      variant="outlined"
    >
      <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
          <Box sx={{ flex: 1 }}>
            <Stack direction="row" spacing={1} alignItems="center" mb={0.5}>
              <Chip
                icon={config.icon}
                label={Type}
                color={config.color}
                size="small"
                variant="outlined"
              />
              {!isViewed && (
                <FiberNewIcon color="error" fontSize="small" titleAccess="New notification" />
              )}
            </Stack>
            <Typography variant="body1" fontWeight={isViewed ? 400 : 600}>
              {Message}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {formattedTime}
            </Typography>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
}
