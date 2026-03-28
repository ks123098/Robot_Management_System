import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  alpha,
  Chip,
  LinearProgress,
  IconButton,
  Button,
  ButtonGroup,
  Tooltip,
  CircularProgress,
  Alert,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Avatar,
  Divider,
  TextField,
  InputAdornment
} from '@mui/material';
import {
  Assignment,
  CheckCircle,
  Cancel,
  Schedule,
  MoreVert,
  PlayArrow,
  Stop,
  ContentCopy,
  Delete,
  Timeline,
  Flag,
  Route,
  Search,
  FilterList,
  TrendingUp,
  Speed,
  AccessTime
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { missionApi } from '../api/missionApi';
import { formatDistanceToNow } from 'date-fns';

const MissionCard: React.FC<{ mission: any }> = ({ mission }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return '#00E396';
      case 'InProgress': return '#00E5FF';
      case 'Planned': return '#775DD0';
      case 'Assigned': return '#00E5FF';
      case 'Cancelled': return '#64748b';
      case 'Failed': return '#FF4560';
      default: return '#94a3b8';
    }
  };

  const getPriorityColor = (priority: number) => {
    if (priority >= 8) return '#FF4560';
    if (priority >= 5) return '#FEB019';
    return '#00E396';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle />;
      case 'InProgress': return <PlayArrow />;
      case 'Cancelled': return <Cancel />;
      default: return <Schedule />;
    }
  };

  // Calculate progress (dummy for now)
  const totalSteps = mission.steps?.length || 0;
  const completedSteps = mission.steps?.filter((s: any) => s.completed).length || 0;
  const progress = totalSteps > 0 ? (completedSteps / totalSteps) * 100 : 0;

  // Dummy ETA calculation
  const eta = mission.status === 'InProgress'
    ? `${Math.floor(Math.random() * 15) + 5}m`
    : '-';

  const duration = mission.estimated_duration_minutes || Math.floor(Math.random() * 20) + 5;

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        background: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderLeft: `4px solid ${getStatusColor(mission.status)}`,
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        '&:hover': {
          transform: 'translateX(4px)',
          boxShadow: `0 8px 20px ${alpha(getStatusColor(mission.status), 0.3)}`,
          borderLeftWidth: '6px'
        }
      }}
    >
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              bgcolor: alpha(getStatusColor(mission.status), 0.15),
              color: getStatusColor(mission.status),
              width: 48,
              height: 48,
              boxShadow: `0 0 20px ${alpha(getStatusColor(mission.status), 0.3)}`
            }}
          >
            {getStatusIcon(mission.status)}
          </Avatar>
          <Box>
            <Typography variant="h6" color="white" fontWeight={700}>
              Mission {mission.id.slice(0, 8)}
            </Typography>
            <Typography variant="caption" color="#64748b">
              Created {formatDistanceToNow(new Date(mission.created_at), { addSuffix: true })}
            </Typography>
          </Box>
        </Box>
        <Box display="flex" gap={1} alignItems="center">
          <Chip
            label={mission.status}
            size="small"
            sx={{
              bgcolor: alpha(getStatusColor(mission.status), 0.15),
              color: getStatusColor(mission.status),
              fontWeight: 700,
              border: `1px solid ${alpha(getStatusColor(mission.status), 0.3)}`,
              boxShadow: `0 0 10px ${alpha(getStatusColor(mission.status), 0.2)}`
            }}
          />
          <IconButton
            size="small"
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{ color: '#94a3b8', '&:hover': { color: '#00E396' } }}
          >
            <MoreVert />
          </IconButton>
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
            PaperProps={{
              sx: {
                bgcolor: 'rgba(15, 23, 42, 0.95)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 2
              }
            }}
          >
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><PlayArrow sx={{ color: '#00E396' }} /></ListItemIcon>
              <ListItemText sx={{ color: 'white' }}>Start Mission</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><ContentCopy sx={{ color: '#00E5FF' }} /></ListItemIcon>
              <ListItemText sx={{ color: 'white' }}>Clone Mission</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><Timeline sx={{ color: '#775DD0' }} /></ListItemIcon>
              <ListItemText sx={{ color: 'white' }}>View Details</ListItemText>
            </MenuItem>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><Stop sx={{ color: '#FEB019' }} /></ListItemIcon>
              <ListItemText sx={{ color: '#FEB019' }}>Cancel Mission</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => setAnchorEl(null)}>
              <ListItemIcon><Delete sx={{ color: '#FF4560' }} /></ListItemIcon>
              <ListItemText sx={{ color: '#FF4560' }}>Delete</ListItemText>
            </MenuItem>
          </Menu>
        </Box>
      </Box>

      {/* Progress Bar */}
      {mission.status === 'InProgress' && (
        <Box mb={2}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
            <Typography variant="caption" color="#94a3b8" fontWeight={600}>
              Progress: {completedSteps}/{totalSteps} steps
            </Typography>
            <Typography variant="caption" color="#00E5FF" fontWeight={700}>
              {Math.round(progress)}%
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              '& .MuiLinearProgress-bar': {
                bgcolor: '#00E5FF',
                borderRadius: 3,
                boxShadow: '0 0 10px rgba(0, 229, 255, 0.5)'
              }
            }}
          />
        </Box>
      )}

      {/* Details Grid */}
      <Grid container spacing={2} mb={2}>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="#64748b">Priority</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              <Flag sx={{ fontSize: 16, color: getPriorityColor(mission.priority) }} />
              <Typography variant="body2" color={getPriorityColor(mission.priority)} fontWeight={700}>
                {mission.priority}/10
              </Typography>
            </Box>
          </Box>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="#64748b">Robot</Typography>
            <Typography variant="body2" color="white" fontWeight={600} mt={0.5}>
              {mission.robot_id ? mission.robot_id.slice(0, 8) : 'Unassigned'}
            </Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="#64748b">Duration</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              <AccessTime sx={{ fontSize: 16, color: '#775DD0' }} />
              <Typography variant="body2" color="white" fontWeight={600}>
                {duration}m
              </Typography>
            </Box>
          </Box>
        </Grid>
        <Grid size={{ xs: 6, sm: 3 }}>
          <Box>
            <Typography variant="caption" color="#64748b">ETA</Typography>
            <Typography variant="body2" color={mission.status === 'InProgress' ? '#00E396' : '#64748b'} fontWeight={600} mt={0.5}>
              {eta}
            </Typography>
          </Box>
        </Grid>
      </Grid>

      {/* Route Preview */}
      <Box
        sx={{
          p: 2,
          background: 'rgba(15, 23, 42, 0.6)',
          borderRadius: 2,
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}
      >
        <Box display="flex" alignItems="center" gap={1} mb={1}>
          <Route sx={{ fontSize: 16, color: '#00E5FF' }} />
          <Typography variant="caption" color="#94a3b8" fontWeight={600}>Route ({totalSteps} waypoints)</Typography>
        </Box>
        <Box display="flex" gap={1} flexWrap="wrap">
          {mission.steps?.slice(0, 5).map((step: any, idx: number) => (
            <Chip
              key={idx}
              label={step.target_waypoint_id.slice(0, 6)}
              size="small"
              sx={{
                bgcolor: step.completed ? alpha('#00E396', 0.15) : alpha('#334155', 0.5),
                color: step.completed ? '#00E396' : '#94a3b8',
                fontSize: '0.7rem',
                border: step.completed ? '1px solid rgba(0, 227, 150, 0.3)' : 'none'
              }}
            />
          ))}
          {totalSteps > 5 && (
            <Chip
              label={`+${totalSteps - 5}`}
              size="small"
              sx={{
                bgcolor: alpha('#334155', 0.5),
                color: '#94a3b8',
                fontSize: '0.7rem'
              }}
            />
          )}
        </Box>
      </Box>
    </Paper>
  );
};

export const Orders: React.FC = () => {
  const { data: missionsData, isLoading, error } = useQuery({
    queryKey: ['missions'],
    queryFn: async () => {
      const response = await missionApi.getAllMissions();
      return response;
    }
  });

  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <CircularProgress sx={{ color: '#00E396' }} />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={4} minHeight="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>
          Failed to load missions data.
        </Alert>
      </Box>
    );
  }

  const missions = missionsData?.missions || [];

  // Filter missions
  let filteredMissions = missions;
  if (filterStatus !== 'All') {
    filteredMissions = filteredMissions.filter((m: any) => m.status === filterStatus);
  }
  if (searchQuery) {
    filteredMissions = filteredMissions.filter((m: any) =>
      m.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.robot_id?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }

  // Statistics
  const totalMissions = missions.length;
  const completedMissions = missions.filter((m: any) => m.status === 'Completed').length;
  const inProgressMissions = missions.filter((m: any) => m.status === 'InProgress').length;
  const plannedMissions = missions.filter((m: any) => m.status === 'Planned' || m.status === 'Assigned').length;
  const successRate = totalMissions > 0 ? Math.round((completedMissions / totalMissions) * 100) : 0;

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 }, overflowY: 'auto' }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box mb={6}>
          <Typography variant="h3" fontWeight={800} gutterBottom sx={{
            letterSpacing: -1,
            background: 'linear-gradient(90deg, #fff, #00E396)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 20px rgba(0, 227, 150, 0.3)'
          }}>
            Mission Control Center
          </Typography>
          <Typography variant="body1" color="#94a3b8" sx={{ fontSize: '1.1rem' }}>
            Track, manage, and optimize your fleet's operational tasks
          </Typography>
        </Box>

        {/* Summary Cards */}
        <Grid container spacing={3} mb={4}>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{
              p: 2,
              background: 'rgba(0, 229, 150, 0.1)',
              border: '1px solid rgba(0, 229, 150, 0.3)',
              borderRadius: 3,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 20px rgba(0, 229, 150, 0.1)',
              transition: 'all 0.3s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(0, 229, 150, 0.2)' }
            }}>
              <Typography variant="caption" color="#94a3b8" fontWeight={600}>Total Missions</Typography>
              <Typography variant="h4" color="#00E396" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(0, 227, 150, 0.5)' }}>{totalMissions}</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{
              p: 2,
              background: 'rgba(0, 229, 255, 0.1)',
              border: '1px solid rgba(0, 229, 255, 0.3)',
              borderRadius: 3,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 20px rgba(0, 229, 255, 0.1)',
              transition: 'all 0.3s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(0, 229, 255, 0.2)' }
            }}>
              <Typography variant="caption" color="#94a3b8" fontWeight={600}>Completed</Typography>
              <Typography variant="h4" color="#00E5FF" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(0, 229, 255, 0.5)' }}>{completedMissions}</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{
              p: 2,
              background: 'rgba(254, 176, 25, 0.1)',
              border: '1px solid rgba(254, 176, 25, 0.3)',
              borderRadius: 3,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 20px rgba(254, 176, 25, 0.1)',
              transition: 'all 0.3s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(254, 176, 25, 0.2)' }
            }}>
              <Typography variant="caption" color="#94a3b8" fontWeight={600}>In Progress</Typography>
              <Typography variant="h4" color="#FEB019" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(254, 176, 25, 0.5)' }}>{inProgressMissions}</Typography>
            </Paper>
          </Grid>
          <Grid size={{ xs: 6, sm: 3 }}>
            <Paper elevation={0} sx={{
              p: 2,
              background: 'rgba(119, 93, 208, 0.1)',
              border: '1px solid rgba(119, 93, 208, 0.3)',
              borderRadius: 3,
              backdropFilter: 'blur(10px)',
              boxShadow: '0 0 20px rgba(119, 93, 208, 0.1)',
              transition: 'all 0.3s',
              '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(119, 93, 208, 0.2)' }
            }}>
              <Typography variant="caption" color="#94a3b8" fontWeight={600}>Success Rate</Typography>
              <Typography variant="h4" color="#775DD0" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(119, 93, 208, 0.5)' }}>{successRate}%</Typography>
            </Paper>
          </Grid>
        </Grid>

        {/* Filters & Search */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} gap={2} flexWrap="wrap">
          <ButtonGroup variant="outlined" sx={{
            '& .MuiButton-root': {
              borderColor: 'rgba(255,255,255,0.1)',
              color: '#94a3b8',
              '&:hover': { borderColor: '#00E396', bgcolor: 'rgba(0, 227, 150, 0.05)', color: '#00E396' }
            },
            '& .Mui-selected': {
              bgcolor: '#00E396 !important',
              color: '#000 !important',
              borderColor: '#00E396 !important',
              fontWeight: 700,
              '&:hover': { bgcolor: '#00b87a !important' }
            }
          }}>
            {['All', 'Planned', 'InProgress', 'Completed', 'Cancelled'].map(status => (
              <Button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={filterStatus === status ? 'Mui-selected' : ''}
              >
                {status}
              </Button>
            ))}
          </ButtonGroup>
          <TextField
            size="small"
            placeholder="Search missions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: '#64748b' }} />
                </InputAdornment>
              ),
              sx: {
                bgcolor: 'rgba(30, 41, 59, 0.4)',
                backdropFilter: 'blur(10px)',
                color: 'white',
                borderRadius: 2,
                '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.1)' },
                '&:hover fieldset': { borderColor: 'rgba(0, 227, 150, 0.3)' },
                '&.Mui-focused fieldset': { borderColor: '#00E396' }
              }
            }}
            sx={{ minWidth: 250 }}
          />
        </Box>

        {/* Mission Cards */}
        <Grid container spacing={3}>
          {filteredMissions.map((mission: any) => (
            <Grid size={{ xs: 12, lg: 6 }} key={mission.id}>
              <MissionCard mission={mission} />
            </Grid>
          ))}
        </Grid>

        {filteredMissions.length === 0 && (
          <Box textAlign="center" py={8}>
            <Assignment sx={{ fontSize: 64, color: '#334155', mb: 2 }} />
            <Typography variant="h6" color="#64748b">
              No missions found
            </Typography>
            <Typography variant="body2" color="#475569" mt={1}>
              {searchQuery ? 'Try adjusting your search' : 'Create a new mission to get started'}
            </Typography>
          </Box>
        )}
      </Container>
    </Box>
  );
};
