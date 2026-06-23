/**
 * App root component.
 * Sets up routing between All Notifications and Priority Inbox pages.
 */

import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';

import { Navbar } from './components/Navbar.jsx';
import { NotificationsPage } from './pages/NotificationsPage.jsx';
import { PriorityPage } from './pages/PriorityPage.jsx';
import { Log } from './utils/logger.js';

const theme = createTheme({
  palette: {
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
  },
  typography: {
    fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  },
});

export default function App() {
  useEffect(() => {
    Log('frontend', 'info', 'config', 'Application initialized');
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<NotificationsPage />} />
          <Route path="/priority" element={<PriorityPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}
