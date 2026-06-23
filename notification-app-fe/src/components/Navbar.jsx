/**
 * Navbar - top navigation bar with links to All Notifications and Priority Inbox pages.
 */

import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import NotificationsIcon from '@mui/icons-material/Notifications';
import PriorityHighIcon from '@mui/icons-material/PriorityHigh';

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <AppBar position="sticky" color="default" elevation={1}>
      <Toolbar>
        <NotificationsIcon sx={{ mr: 1 }} color="primary" />
        <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
          Campus Notifications
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant={location.pathname === '/' ? 'contained' : 'text'}
            size="small"
            onClick={() => navigate('/')}
          >
            All
          </Button>
          <Button
            variant={location.pathname === '/priority' ? 'contained' : 'text'}
            size="small"
            startIcon={<PriorityHighIcon />}
            onClick={() => navigate('/priority')}
          >
            Priority
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
