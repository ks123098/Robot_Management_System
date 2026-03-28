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
  Avatar,
  Divider,
  CircularProgress,
  Alert,
  Button,
  ButtonGroup,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow
} from '@mui/material';
import {
  BatteryChargingFull,
  ElectricBolt,
  TrendingUp,
  Schedule,
  CheckCircle,
  Warning,
  Speed,
  Park,
  AttachMoney,
  Build,
  SmartToy,
  AccessTime
} from '@mui/icons-material';
import { useRobots } from '../hooks/useRobots';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// Dummy data for charging analytics
const peakHoursData = [
  { hour: '00', load: 15 },
  { hour: '04', load: 25 },
  { hour: '08', load: 45 },
  { hour: '12', load: 35 },
  { hour: '16', load: 55 },
  { hour: '20', load: 65 },
  { hour: '23', load: 40 }
];

const energyCostData = [
  { day: 'Mon', cost: 45, kwh: 156 },
  { day: 'Tue', cost: 52, kwh: 178 },
  { day: 'Wed', cost: 38, kwh: 132 },
  { day: 'Thu', cost: 65, kwh: 215 },
  { day: 'Fri', cost: 48, kwh: 165 },
  { day: 'Sat', cost: 25, kwh: 89 },
  { day: 'Sun', cost: 30, kwh: 102 }
];

const stationUtilization = [
  { name: 'Station A', value: 85 },
  { name: 'Station B', value: 65 },
  { name: 'Station C', value: 45 },
  { name: 'Station D', value: 30 }
];

const ChargingSessionCard: React.FC<{ robot: any }> = ({ robot }) => {
  const chargingProgress = Math.min(robot.battery_level, 100);
  const timeRemaining = Math.round((100 - robot.battery_level) / 2); // Dummy: 2% per minute
  const chargingSpeed = (Math.random() * 2 + 3).toFixed(1); // kW
  const sessionDuration = Math.floor(Math.random() * 45) + 10; // minutes

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        background: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderLeft: '4px solid #00E396',
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: `0 8px 24px ${alpha('#00E396', 0.3)}`,
          borderLeftWidth: '6px'
        }
      }}
    >
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar
            sx={{
              width: 48,
              height: 48,
              bgcolor: alpha('#00E396', 0.15),
              border: '2px solid #00E396',
              boxShadow: '0 0 20px rgba(0, 227, 150, 0.3)'
            }}
          >
            <SmartToy sx={{ color: '#00E396' }} />
          </Avatar>
          <Box>
            <Typography variant="h6" color="white" fontWeight={700}>
              {robot.name}
            </Typography>
            <Typography variant="caption" color="#64748b">
              Session: {sessionDuration}m
            </Typography>
          </Box>
        </Box>
        <Chip
          icon={<ElectricBolt />}
          label={`${chargingSpeed} kW`}
          size="small"
          sx={{
            bgcolor: alpha('#00E396', 0.15),
            color: '#00E396',
            fontWeight: 700,
            border: '1px solid rgba(0, 227, 150, 0.3)',
            boxShadow: '0 0 10px rgba(0, 227, 150, 0.2)'
          }}
        />
      </Box>

      <Box mb={2}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <Typography variant="body2" color="#94a3b8" fontWeight={600}>
            Battery Level
          </Typography>
          <Typography variant="h6" color="#00E396" fontWeight={700}>
            {Math.round(robot.battery_level)}%
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={chargingProgress}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: 'rgba(255, 255, 255, 0.1)',
            '& .MuiLinearProgress-bar': {
              bgcolor: '#00E396',
              borderRadius: 4,
              boxShadow: '0 0 10px rgba(0, 227, 150, 0.5)'
            }
          }}
        />
      </Box>

      <Grid container spacing={2}>
        <Grid size={{ xs: 6 }}>
          <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <Typography variant="caption" color="#64748b">Time Remaining</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              <AccessTime sx={{ fontSize: 16, color: '#00E5FF' }} />
              <Typography variant="body2" color="white" fontWeight={600}>
                {timeRemaining}m
              </Typography>
            </Box>
          </Box>
        </Grid>
        <Grid size={{ xs: 6 }}>
          <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <Typography variant="caption" color="#64748b">Health</Typography>
            <Box display="flex" alignItems="center" gap={1} mt={0.5}>
              <CheckCircle sx={{ fontSize: 16, color: '#00E396' }} />
              <Typography variant="body2" color="white" fontWeight={600}>
                Excellent
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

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
      background: 'rgba(30, 41, 59, 0.4)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: 3,
      height: '100%',
      transition: 'all 0.3s',
      '&:hover': { transform: 'translateY(-2px)', borderColor: alpha(color, 0.3) }
    }}
  >
    <Box display="flex" alignItems="center" gap={1} mb={2}>
      <Avatar sx={{ bgcolor: alpha(color, 0.15), color, width: 40, height: 40, boxShadow: `0 0 15px ${alpha(color, 0.3)}` }}>
        {icon}
      </Avatar>
      <Typography variant="body2" color="#94a3b8" fontWeight={600}>
        {title}
      </Typography>
    </Box>
    <Typography variant="h4" color="white" fontWeight={700} mb={1}>
      {value}
    </Typography>
    {subtitle && (
      <Typography variant="caption" color="#64748b">
        {subtitle}
      </Typography>
    )}
    {trend && (
      <Chip
        size="small"
        label={trend}
        sx={{
          mt: 1,
          bgcolor: alpha('#00E396', 0.15),
          color: '#00E396',
          fontWeight: 700,
          fontSize: '0.7rem',
          border: '1px solid rgba(0, 227, 150, 0.2)'
        }}
      />
    )}
  </Paper>
);

export const Stations: React.FC = () => {
  const { data: robotsData, isLoading, error } = useRobots();
  const [period, setPeriod] = useState('7D');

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
          Failed to load charging station data.
        </Alert>
      </Box>
    );
  }

  const robots = robotsData?.robots || [];
  const chargingRobots = robots.filter(r => r.current_status === 'Charging');
  const totalStations = 4; // Dummy
  const activeStations = chargingRobots.length > 0 ? Math.min(chargingRobots.length, totalStations) : 0;
  const avgChargingTime = 35; // minutes
  const totalEnergyToday = 156; // kWh
  const energyCostToday = 45; // $
  const carbonSaved = 78; // kg CO2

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
            Power & Charging Management
          </Typography>
          <Typography variant="body1" color="#94a3b8" sx={{ fontSize: '1.1rem' }}>
            Monitor energy consumption, charging efficiency, and station utilization
          </Typography>
        </Box>

        {/* Primary Metrics */}
        <Grid container spacing={3} mb={4}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Active Charging"
              value={chargingRobots.length}
              subtitle={`${activeStations}/${totalStations} stations in use`}
              icon={<BatteryChargingFull />}
              color="#00E396"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Energy Today"
              value={`${totalEnergyToday} kWh`}
              subtitle="Total consumption"
              icon={<ElectricBolt />}
              color="#FEB019"
              trend="-8% vs yesterday"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Cost Today"
              value={`$${energyCostToday}`}
              subtitle="Energy expenses"
              icon={<AttachMoney />}
              color="#00E5FF"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <MetricCard
              title="Carbon Saved"
              value={`${carbonSaved} kg`}
              subtitle="CO₂ reduction"
              icon={<Park />}
              color="#00E396"
              trend="+12%"
            />
          </Grid>
        </Grid>

        {/* Active Charging Sessions */}
        <Box mb={4}>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6" color="white" fontWeight={700}>
              Active Charging Sessions
            </Typography>
            <Chip
              label={`${chargingRobots.length} Active`}
              sx={{
                bgcolor: 'rgba(0, 227, 150, 0.15)',
                color: '#00E396',
                fontWeight: 700,
                border: '1px solid rgba(0, 227, 150, 0.3)',
                boxShadow: '0 0 15px rgba(0, 227, 150, 0.2)'
              }}
            />
          </Box>
          {chargingRobots.length > 0 ? (
            <Grid container spacing={3}>
              {chargingRobots.map(robot => (
                <Grid size={{ xs: 12, md: 6, lg: 4 }} key={robot.id}>
                  <ChargingSessionCard robot={robot} />
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper
              elevation={0}
              sx={{
                p: 6,
                background: 'rgba(30, 41, 59, 0.4)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderRadius: 4,
                textAlign: 'center'
              }}
            >
              <BatteryChargingFull sx={{ fontSize: 64, color: '#334155', mb: 2 }} />
              <Typography variant="h6" color="#64748b">
                No Active Charging Sessions
              </Typography>
              <Typography variant="body2" color="#475569" mt={1}>
                All robots are currently operational or idle
              </Typography>
            </Paper>
          )}
        </Box>

        {/* Analytics Charts */}
        <Grid container spacing={3} mb={4}>
          {/* Peak Hours */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: 400,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Typography variant="h6" color="white" fontWeight={700} mb={3} display="flex" alignItems="center" gap={1}>
                <Box component="span" sx={{ width: 4, height: 24, bgcolor: '#00E396', borderRadius: 1 }} />
                Peak Charging Hours
              </Typography>
              <ResponsiveContainer width="100%" height="85%">
                <AreaChart data={peakHoursData}>
                  <defs>
                    <linearGradient id="colorLoad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#00E396" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#00E396" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="hour" stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                  <Area type="monotone" dataKey="load" stroke="#00E396" strokeWidth={3} fillOpacity={1} fill="url(#colorLoad)" />
                </AreaChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>

          {/* Energy Cost Trend */}
          <Grid size={{ xs: 12, lg: 6 }}>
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
                <Typography variant="h6" color="white" fontWeight={700}>
                  Energy Cost Trend
                </Typography>
                <ButtonGroup size="small" variant="outlined" sx={{
                  '& .MuiButton-root': {
                    borderColor: 'rgba(255,255,255,0.1)',
                    color: '#94a3b8',
                    '&:hover': { borderColor: '#00E396', color: '#00E396' }
                  },
                  '& .Mui-selected': {
                    bgcolor: '#00E396 !important',
                    color: '#000 !important',
                    borderColor: '#00E396 !important',
                    fontWeight: 700
                  }
                }}>
                  <Button className={period === '7D' ? 'Mui-selected' : ''} onClick={() => setPeriod('7D')}>7D</Button>
                  <Button className={period === '30D' ? 'Mui-selected' : ''} onClick={() => setPeriod('30D')}>30D</Button>
                </ButtonGroup>
              </Box>
              <ResponsiveContainer width="100%" height="85%">
                <BarChart data={energyCostData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                  <Legend />
                  <Bar dataKey="cost" name="Cost ($)" fill="#00E5FF" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="kwh" name="kWh" fill="#00E396" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>

        {/* Station Utilization & Maintenance */}
        <Grid container spacing={3}>
          {/* Station Utilization */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Typography variant="h6" color="white" fontWeight={700} mb={3}>
                Station Utilization
              </Typography>
              {stationUtilization.map((station, index) => (
                <Box key={station.name} mb={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                    <Typography variant="body2" color="#94a3b8" fontWeight={600}>{station.name}</Typography>
                    <Typography variant="body2" color="white" fontWeight={700}>{station.value}%</Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={station.value}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      bgcolor: 'rgba(255, 255, 255, 0.1)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: station.value > 70 ? '#FF4560' : station.value > 50 ? '#FEB019' : '#00E396',
                        borderRadius: 4,
                        boxShadow: `0 0 10px ${station.value > 70 ? '#FF4560' : station.value > 50 ? '#FEB019' : '#00E396'}`
                      }
                    }}
                  />
                </Box>
              ))}
            </Paper>
          </Grid>

          {/* Maintenance Schedule */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Box display="flex" alignItems="center" gap={1} mb={3}>
                <Build sx={{ color: '#FEB019' }} />
                <Typography variant="h6" color="white" fontWeight={700}>
                  Maintenance Schedule
                </Typography>
              </Box>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)' }}>Station</TableCell>
                      <TableCell sx={{ color: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)' }}>Next Service</TableCell>
                      <TableCell sx={{ color: '#94a3b8', borderColor: 'rgba(255,255,255,0.1)' }}>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {['Station A', 'Station B', 'Station C', 'Station D'].map((station, idx) => {
                      const daysUntil = [45, 12, 3, 28][idx];
                      const status = daysUntil < 7 ? 'urgent' : daysUntil < 30 ? 'soon' : 'ok';
                      return (
                        <TableRow key={station}>
                          <TableCell sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.05)', fontWeight: 600 }}>{station}</TableCell>
                          <TableCell sx={{ color: '#94a3b8', borderColor: 'rgba(255,255,255,0.05)' }}>{daysUntil} days</TableCell>
                          <TableCell sx={{ borderColor: 'rgba(255,255,255,0.05)' }}>
                            <Chip
                              label={status === 'urgent' ? 'Urgent' : status === 'soon' ? 'Soon' : 'OK'}
                              size="small"
                              sx={{
                                bgcolor: alpha(status === 'urgent' ? '#FF4560' : status === 'soon' ? '#FEB019' : '#00E396', 0.15),
                                color: status === 'urgent' ? '#FF4560' : status === 'soon' ? '#FEB019' : '#00E396',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                height: 20,
                                border: `1px solid ${alpha(status === 'urgent' ? '#FF4560' : status === 'soon' ? '#FEB019' : '#00E396', 0.3)}`
                              }}
                            />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
