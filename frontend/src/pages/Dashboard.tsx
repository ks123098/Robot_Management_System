import React from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Grid,
  alpha,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  IconButton,
  Popover
} from '@mui/material';
import {
  ArrowForward,
  TrendingUp,
  Speed,
  BatteryChargingFull,
  Warning,
  CheckCircle,
  Schedule,
  LocalShipping,
  ElectricBolt,
  AttachMoney,
  Build,
  Notifications,
  MoreVert
} from '@mui/icons-material';
import { useRobots } from '../hooks/useRobots';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar
} from 'recharts';

// Dummy data for new metrics
const hourlyThroughput = [
  { hour: '00:00', missions: 2 },
  { hour: '04:00', missions: 1 },
  { hour: '08:00', missions: 12 },
  { hour: '12:00', missions: 18 },
  { hour: '16:00', missions: 15 },
  { hour: '20:00', missions: 8 },
  { hour: '23:00', missions: 4 }
];

const missionActivity = [
  { time: '00:00', completed: 12, failed: 1 },
  { time: '04:00', completed: 8, failed: 0 },
  { time: '08:00', completed: 25, failed: 2 },
  { time: '12:00', completed: 32, failed: 1 },
  { time: '16:00', completed: 28, failed: 3 },
  { time: '20:00', completed: 18, failed: 1 },
  { time: '23:59', completed: 10, failed: 0 }
];

const MetricCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  color: string;
  trend?: string;
}> = ({ title, value, subtitle, icon, color, trend }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      height: '100%',
      background: 'rgba(30, 41, 59, 0.4)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: 4,
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
      cursor: 'default',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: `0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.2)`,
        borderColor: alpha(color, 0.5)
      }
    }}
  >
    <Box sx={{ position: 'absolute', top: -20, right: -20, opacity: 0.1, transform: 'rotate(15deg)' }}>
      <Avatar sx={{ width: 140, height: 140, bgcolor: color }}>
        {icon}
      </Avatar>
    </Box>
    <Box display="flex" alignItems="center" gap={1.5} mb={2}>
      <Avatar sx={{
        bgcolor: alpha(color, 0.15),
        color: color,
        width: 48,
        height: 48,
        boxShadow: `0 0 20px ${alpha(color, 0.3)}`
      }}>
        {icon}
      </Avatar>
      <Typography variant="body2" color="#94a3b8" fontWeight={600} letterSpacing={0.5}>
        {title.toUpperCase()}
      </Typography>
    </Box>
    <Typography variant="h3" color="white" fontWeight={700} mb={1} sx={{ textShadow: '0 2px 10px rgba(0,0,0,0.3)' }}>
      {value}
    </Typography>
    <Box display="flex" alignItems="center" gap={1}>
      {trend && (
        <Chip
          size="small"
          label={trend}
          sx={{
            bgcolor: alpha('#00E396', 0.15),
            color: '#00E396',
            fontWeight: 700,
            fontSize: '0.75rem',
            height: 24,
            borderRadius: '6px',
            border: '1px solid rgba(0, 227, 150, 0.2)'
          }}
        />
      )}
      {subtitle && (
        <Typography variant="caption" color="#64748b" fontWeight={500}>
          {subtitle}
        </Typography>
      )}
    </Box>
  </Paper>
);

export const Dashboard: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { data: robotsData, isLoading, error } = useRobots();
  const [anchorEl, setAnchorEl] = React.useState<HTMLButtonElement | null>(null);

  const handleAlertClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);
  const id = open ? 'simple-popover' : undefined;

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
          System Overview could not be loaded.
        </Alert>
      </Box>
    );
  }

  const robots = robotsData?.robots || [];

  // Status summary
  const statusCounts = robots.reduce((acc, robot) => {
    acc[robot.current_status] = (acc[robot.current_status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const pieData = [
    { name: 'Idle', value: statusCounts['Idle'] || 0, color: '#64748b' },
    { name: 'Active', value: statusCounts['Active'] || 0, color: '#00E396' },
    { name: 'Charging', value: statusCounts['Charging'] || 0, color: '#00E5FF' },
    { name: 'Error', value: statusCounts['Error'] || 0, color: '#ef4444' },
  ].filter(d => d.value > 0);

  const activeRatio = robots.length > 0
    ? Math.round(((statusCounts['Active'] || 0) / robots.length) * 100)
    : 0;

  const avgBattery = robots.length > 0
    ? Math.round(robots.reduce((sum, r) => sum + r.battery_level, 0) / robots.length)
    : 0;

  const uptime = 99.9; // Professional grade dummy
  const missionsToday = 142;
  const avgMissionTime = 8.5; // minutes
  const totalDistance = 245; // km
  const energyToday = 156; // kWh
  const costPerMission = 1.8; // $



  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl" sx={{ py: 2 }}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={6}>
          <Box>
            <Typography variant="h3" fontWeight={800} gutterBottom sx={{
              letterSpacing: -1,
              background: 'linear-gradient(90deg, #fff, #00E396)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 20px rgba(0, 227, 150, 0.3)'
            }}>
              Command Center
            </Typography>
            <Typography variant="body1" color="#94a3b8" sx={{ fontSize: '1.1rem' }}>
              Real-time fleet operations and performance analytics
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <Button
              variant="outlined"
              startIcon={<Notifications />}
              onClick={handleAlertClick}
              sx={{
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#94a3b8',
                borderRadius: 3,
                px: 2,
                '&:hover': { borderColor: '#00E396', color: '#00E396', bgcolor: 'rgba(0, 227, 150, 0.05)' }
              }}
            >
              Alerts (2)
            </Button>
            <Popover
              id={id}
              open={open}
              anchorEl={anchorEl}
              onClose={handleClose}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              PaperProps={{
                sx: {
                  mt: 1.5,
                  width: 400,
                  background: 'rgba(15, 23, 42, 0.95)',
                  backdropFilter: 'blur(20px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: 4,
                  boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)'
                }
              }}
            >
              <Box p={2} borderBottom="1px solid rgba(255,255,255,0.1)">
                <Typography variant="h6" color="white" fontWeight={700}>Notifications</Typography>
              </Box>
              <List sx={{ maxHeight: 400, overflowY: 'auto', p: 1 }}>
                <ListItem sx={{
                  background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                  borderLeft: '4px solid #ef4444',
                  borderRadius: 1,
                  mb: 1
                }}>
                  <ListItemIcon>
                    <Warning sx={{ color: '#ef4444' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" color="white" fontWeight={600}>AMR-002 Critical Battery</Typography>}
                    secondary={<Typography variant="caption" color="rgba(255,255,255,0.5)">Battery level dropped below 15%</Typography>}
                  />
                  <Chip label="Critical" size="small" sx={{ bgcolor: '#ef4444', color: 'white', height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                </ListItem>

                <ListItem sx={{
                  background: 'linear-gradient(90deg, rgba(254, 176, 25, 0.1) 0%, rgba(254, 176, 25, 0.05) 100%)',
                  borderLeft: '4px solid #FEB019',
                  borderRadius: 1,
                  mb: 1
                }}>
                  <ListItemIcon>
                    <Build sx={{ color: '#FEB019' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" color="white" fontWeight={600}>AMR-001 Maintenance Due</Typography>}
                    secondary={<Typography variant="caption" color="rgba(255,255,255,0.5)">Scheduled maintenance in 24h</Typography>}
                  />
                  <Chip label="Warning" size="small" sx={{ bgcolor: '#FEB019', color: 'black', height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                </ListItem>
              </List>
              <Box p={1.5} borderTop="1px solid rgba(255,255,255,0.1)" textAlign="center">
                <Button size="small" sx={{ color: '#00E396' }} fullWidth>Mark all as read</Button>
              </Box>
            </Popover>
            <Button
              variant="contained"
              endIcon={<ArrowForward />}
              onClick={() => onNavigate('map')}
              sx={{
                background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                color: '#000',
                fontWeight: 700,
                borderRadius: 3,
                px: 3,
                boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)',
                  boxShadow: '0 6px 20px 0 rgba(0, 227, 150, 0.6)',
                  transform: 'translateY(-2px)'
                },
                transition: 'all 0.3s ease'
              }}
            >
              Live Map View
            </Button>
          </Box>
        </Box>

        {/* Primary KPIs */}
        <Grid container spacing={3} mb={4}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="System Health"
              value={`${uptime}%`}
              subtitle="Optimal Performance"
              icon={<CheckCircle />}
              color="#00E396"
              trend="stable"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Active Missions"
              value={missionsToday}
              subtitle="Target: 150/day"
              icon={<LocalShipping />}
              color="#00E5FF"
              trend="+12%"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Fleet Utilization"
              value={`${activeRatio}%`}
              subtitle={`${statusCounts['Active'] || 0} active / ${robots.length} total`}
              icon={<Speed />}
              color="#775DD0"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Power Status"
              value={`${avgBattery}%`}
              subtitle="Avg Battery Level"
              icon={<BatteryChargingFull />}
              color="#FEB019"
            />
          </Grid>
        </Grid>

        {/* Charts Row */}
        <Grid container spacing={3} mb={4}>
          {/* Mission Activity */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: 400,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h6" color="white" fontWeight={700} display="flex" alignItems="center" gap={1}>
                  <TrendingUp sx={{ color: '#00E396' }} /> Mission Activity Trend
                </Typography>
                <IconButton size="small" sx={{ color: '#64748b' }}><MoreVert /></IconButton>
              </Box>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={missionActivity}>
                  <defs>
                    <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E396" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00E396" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="colorFailed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#FF4560" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#FF4560" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={{ stroke: '#334155' }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} axisLine={{ stroke: '#334155' }} />
                  <Tooltip
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: 8, color: '#fff' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="completed" stroke="#00E396" strokeWidth={3} fillOpacity={1} fill="url(#colorCompleted)" />
                  <Area type="monotone" dataKey="failed" stroke="#FF4560" strokeWidth={3} fillOpacity={1} fill="url(#colorFailed)" />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Fleet Distribution */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: 400,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                <Typography variant="h6" color="white" fontWeight={700}>
                  Fleet Status
                </Typography>
                <Chip label="Real-time" size="small" color="success" variant="outlined" sx={{ borderColor: '#00E396', color: '#00E396', height: 20, fontSize: '0.65rem' }} />
              </Box>
              <ResponsiveContainer width="100%" height="65%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: 8 }} />
                </PieChart>
              </ResponsiveContainer>
              <Box mt={2}>
                {pieData.map((item) => (
                  <Box key={item.name} display="flex" justifyContent="space-between" alignItems="center" mb={1.5} px={2} py={0.5} borderRadius={1} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                    <Box display="flex" alignItems="center" gap={1.5}>
                      <Box sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: item.color, boxShadow: `0 0 10px ${item.color}` }} />
                      <Typography variant="body2" color="#94a3b8" fontWeight={500}>{item.name}</Typography>
                    </Box>
                    <Typography variant="body2" color="white" fontWeight={700}>{item.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Bottom Panel: Alerts & Efficiency */}
        <Grid container spacing={3}>
          {/* Throughput */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: 350
            }}>
              <Typography variant="h6" color="white" fontWeight={700} mb={3} display="flex" alignItems="center" gap={1}>
                <Speed sx={{ color: '#00E5FF' }} /> Hourly Throughput
              </Typography>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={hourlyThroughput}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="hour" stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: '#334155', borderRadius: 8 }} cursor={{ fill: 'rgba(255,255,255,0.05)' }} />
                  <Bar dataKey="missions" fill="#00E5FF" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Active Alerts */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: 350
            }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={3}>
                <Box display="flex" alignItems="center" gap={1}>
                  <Notifications sx={{ color: '#FEB019' }} />
                  <Typography variant="h6" color="white" fontWeight={700}>
                    System Alerts
                  </Typography>
                </Box>
                <Chip label="2 Active" size="small" sx={{ bgcolor: 'rgba(254, 176, 25, 0.2)', color: '#FEB019', fontWeight: 700 }} />
              </Box>

              <List sx={{ maxHeight: 240, overflowY: 'auto' }}>
                <ListItem sx={{
                  background: 'linear-gradient(90deg, rgba(239, 68, 68, 0.1) 0%, rgba(239, 68, 68, 0.05) 100%)',
                  borderLeft: '4px solid #ef4444',
                  borderRadius: 1,
                  mb: 1.5
                }}>
                  <ListItemIcon>
                    <Warning sx={{ color: '#ef4444' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" color="white" fontWeight={600}>AMR-002 Critical Battery</Typography>}
                    secondary={<Typography variant="caption" color="rgba(255,255,255,0.5)">Battery level dropped below 15%</Typography>}
                  />
                  <Chip label="Critical" size="small" sx={{ bgcolor: '#ef4444', color: 'white', height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                </ListItem>

                <ListItem sx={{
                  background: 'linear-gradient(90deg, rgba(254, 176, 25, 0.1) 0%, rgba(254, 176, 25, 0.05) 100%)',
                  borderLeft: '4px solid #FEB019',
                  borderRadius: 1,
                  mb: 1.5
                }}>
                  <ListItemIcon>
                    <Build sx={{ color: '#FEB019' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" color="white" fontWeight={600}>AMR-001 Maintenance Due</Typography>}
                    secondary={<Typography variant="caption" color="rgba(255,255,255,0.5)">Scheduled maintenance in 24h</Typography>}
                  />
                  <Chip label="Warning" size="small" sx={{ bgcolor: '#FEB019', color: 'black', height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                </ListItem>

                <ListItem sx={{
                  background: 'rgba(59, 130, 246, 0.1)',
                  borderLeft: '4px solid #3b82f6',
                  borderRadius: 1
                }}>
                  <ListItemIcon>
                    <CheckCircle sx={{ color: '#3b82f6' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={<Typography variant="body2" color="white" fontWeight={600}>System Backup Completed</Typography>}
                    secondary={<Typography variant="caption" color="rgba(255,255,255,0.5)">Daily backup finished at 04:00 AM</Typography>}
                  />
                  <Chip label="Info" size="small" sx={{ bgcolor: '#3b82f6', color: 'white', height: 20, fontSize: '0.65rem', fontWeight: 700 }} />
                </ListItem>
              </List>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
