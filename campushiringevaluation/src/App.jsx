import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Alert,
  CircularProgress,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import StarIcon from '@mui/icons-material/Star';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { sortNotifications } from './utils/notificationSorter';
export default function App() {
  const [notifications, setNotifications] = useState([]);
  const [viewMode, setViewMode] = useState('all');
  const [viewedIds, setViewedIds] = useState(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000);

    fetch('http://4.244.186.213/evaluation-service/notifications', {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Request failed with status ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setNotifications(data.notifications || []);
        setErrorMessage('');
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setErrorMessage('Unable to load notifications. Please check your connection or try again later.');
          return;
        }

        setErrorMessage('The notifications service took too long to respond. Please try again later.');
      })
      .finally(() => {
        clearTimeout(timeoutId);
        setIsLoading(false);
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, []);
  const toggleViewed=(id)=>{
    const updatedViewed=new Set(viewedIds);
    if(updatedViewed.has(id))
    {
      updatedViewed.delete(id);
    }
    else
    {
      updatedViewed.add(id);
    }
    setViewedIds(updatedViewed);
  };
  const displayedNotifications = viewMode === 'priority'
    ? sortNotifications(notifications).slice(0, 10)
    : notifications;
  const getChipColor=(type)=>{
    switch(type)
    {
      case 'Placement':
        return 'error';
      case 'Results':
        return 'warning';
      case 'Events':
        return 'info';
      default:
        return 'default';
    }
  };
  return (
    <Container maxWidth="md" sx={{ mt : 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, gap: 1.5 }}>
        <NotificationsIcon color="primary" sx={{ fontSize: 32 }} />
        <Typography variant="h4" component="h1" fontWeight="bold">
          Campus Notifications Portal
        </Typography>
      </Box>
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <ToggleButtonGroup
          value={viewMode}
          exclusive
          onChange={(e, val) => val && setViewMode(val)}
          color="primary"
        >
          <ToggleButton value="all">All Notifications</ToggleButton>
          <ToggleButton value="priority">
            <StarIcon sx={{ fontSize: 18, mr: 0.5 }} /> Priority Inbox (Top 10)
          </ToggleButton>
        </ToggleButtonGroup>

        <Typography variant="body2" color="text.secondary">
          Total items found: {displayedNotifications.length}
        </Typography>
      </Box>
      {errorMessage && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMessage}
        </Alert>
      )}
      <Grid container spacing={2}>
        {isLoading ? (
          <Grid size={{ xs: 12 }}>
            <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
              <CircularProgress />
            </Box>
          </Grid>
        ) : displayedNotifications.length === 0 ? (
          <Grid size={{ xs: 12 }}>
            <Typography variant="subtitle1" color="text.secondary" textAlign="center" sx={{ my: 4 }}>
              No notifications available at this moment.
            </Typography>
          </Grid>
        ) : (
          displayedNotifications.map((item) => {
            const isViewed = viewedIds.has(item.ID);
            return (
              <Grid size={{ xs: 12 }} key={item.ID}>
                <Card 
                  variant="outlined" 
                  sx={{ 
                    opacity: isViewed ? 0.6 : 1,
                    borderLeft: `5px solid`,
                    borderColor: `${getChipColor(item.Type)}.main`,
                    backgroundColor: isViewed ? '#fafafa' : '#fff'
                  }}
                >
                  <CardContent sx={{ py: 2, '&:last-child': { pb: 2 } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                      <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Chip 
                          label={item.Type} 
                          color={getChipColor(item.Type)} 
                          size="small" 
                          fontWeight="bold" 
                        />
                        <Typography variant="caption" color="text.secondary">
                          {item.Timestamp}
                        </Typography>
                      </Box>
                      <Button 
                        size="small" 
                        variant={isViewed ? "text" : "outlined"}
                        color={isViewed ? "secondary" : "primary"}
                        onClick={() => toggleViewed(item.ID)}
                        startIcon={isViewed ? <CheckCircleIcon /> : null}
                      >
                        {isViewed ? "Viewed" : "Mark as Viewed"}
                      </Button>
                    </Box>

                    <Typography variant="body1" color="text.primary" sx={{ mt: 1 }}>
                      {item.Message}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })
        )}
      </Grid>
    </Container>
  );
      
  
  
}




  
