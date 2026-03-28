import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  Grid,
  alpha,
  Button,
  ButtonGroup,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  LinearProgress,
  CircularProgress
} from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell
} from 'recharts';
import { Download, TrendingUp, EmojiEvents, Schedule, BatteryFull, AutoGraph, Psychology } from '@mui/icons-material';

// --- Dummy Data ---
const dailyMissionData = [
  { day: 'Mon', completed: 45, failed: 2, canceled: 1, successRate: 95.7 },
  { day: 'Tue', completed: 52, failed: 1, canceled: 0, successRate: 98.1 },
  { day: 'Wed', completed: 38, failed: 5, canceled: 2, successRate: 84.4 },
  { day: 'Thu', completed: 65, failed: 0, canceled: 1, successRate: 98.5 },
  { day: 'Fri', completed: 48, failed: 2, canceled: 3, successRate: 90.6 },
  { day: 'Sat', completed: 25, failed: 0, canceled: 0, successRate: 100 },
  { day: 'Sun', completed: 30, failed: 1, canceled: 0, successRate: 96.8 },
];

const robotPerformanceData = [
  { name: 'AMR-001', distance: 120, missions: 15, efficiency: 95, uptime: 98, batteryHealth: 92 },
  { name: 'AMR-002', distance: 98, missions: 12, efficiency: 88, uptime: 95, batteryHealth: 88 },
  { name: 'AMR-003', distance: 145, missions: 18, efficiency: 92, uptime: 99, batteryHealth: 95 },
];

const energyData = [
  { time: '00:00', consumption: 20 },
  { time: '04:00', consumption: 15 },
  { time: '08:00', consumption: 65 },
  { time: '12:00', consumption: 85 },
  { time: '16:00', consumption: 70 },
  { time: '20:00', consumption: 45 },
  { time: '23:59', consumption: 30 },
];

const hourlyUtilization = [
  { hour: '00', util: 15 },
  { hour: '02', util: 10 },
  { hour: '04', util: 8 },
  { hour: '06', util: 25 },
  { hour: '08', util: 75 },
  { hour: '10', util: 85 },
  { hour: '12', util: 90 },
  { hour: '14', util: 88 },
  { hour: '16', util: 82 },
  { hour: '18', util: 65 },
  { hour: '20', util: 45 },
  { hour: '22', util: 30 },
];

const zoneTraffic = [
  { zone: 'Warehouse', visits: 245, avgTime: 12 },
  { zone: 'Loading Dock', visits: 189, avgTime: 8 },
  { zone: 'Charging Area', visits: 156, avgTime: 45 },
  { zone: 'Restricted', visits: 12, avgTime: 3 },
];

const batteryHealthData = [
  { robot: 'AMR-001', health: 92, cycles: 245, degradation: 8 },
  { robot: 'AMR-002', health: 88, cycles: 312, degradation: 12 },
  { robot: 'AMR-003', health: 95, cycles: 198, degradation: 5 },
];

const maintenancePredictions = [
  { robot: 'AMR-001', issue: 'Wheel Deformation', risk: 'Low', daysLeft: 45, confidence: 89, color: '#00E396' },
  { robot: 'AMR-002', issue: 'Battery Capacity Drop', risk: 'High', daysLeft: 12, confidence: 94, color: '#FF4560' },
  { robot: 'AMR-003', issue: 'Sensor Calibration', risk: 'Medium', daysLeft: 28, confidence: 82, color: '#FEB019' },
];

const trafficBottleneckForecast = [
  { zone: 'Warehouse B-4', congestionRisk: 85, peakTime: '14:00 - 16:00', status: 'Critical' },
  { zone: 'Loading Dock North', congestionRisk: 62, peakTime: '09:00 - 11:00', status: 'Warning' },
  { zone: 'Main Corridor', congestionRisk: 40, peakTime: 'Active', status: 'Stable' },
];

const missionThroughputForecast = [
  { day: 'Mon', actual: 48, predicted: 50 },
  { day: 'Tue', actual: 53, predicted: 52 },
  { day: 'Wed', actual: 45, predicted: 48 },
  { day: 'Thu', actual: 65, predicted: 62 },
  { day: 'Fri', actual: 52, predicted: 55 },
  { day: 'Sat', predicted: 40 },
  { day: 'Sun', predicted: 35 },
];

const energyOptimizationAi = [
  { time: '00:00', current: 20, optimized: 15 },
  { time: '04:00', current: 15, optimized: 12 },
  { time: '08:00', current: 65, optimized: 50 },
  { time: '12:00', current: 85, optimized: 70 },
  { time: '16:00', current: 70, optimized: 55 },
  { time: '20:00', current: 45, optimized: 35 },
  { time: '23:59', current: 30, optimized: 22 },
];

// --- Components ---
const ChartPaper: React.FC<{ title: string; children: React.ReactNode; height?: number | string }> = ({ title, children, height = 400 }) => (
  <Paper
    elevation={0}
    sx={{
      p: 3,
      height,
      background: 'rgba(30, 41, 59, 0.4)',
      backdropFilter: 'blur(20px)',
      border: '1px solid rgba(255, 255, 255, 0.1)',
      borderRadius: 4,
      display: 'flex',
      flexDirection: 'column',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)',
      transition: 'transform 0.3s ease',
      '&:hover': {
        transform: 'translateY(-4px)',
        borderColor: 'rgba(0, 227, 150, 0.2)'
      }
    }}
  >
    <Typography variant="h6" color="white" fontWeight={700} mb={3} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Box component="span" sx={{ width: 4, height: 24, bgcolor: '#00E396', borderRadius: 1 }} />
      {title}
    </Typography>
    <Box flex={1} minHeight={0}>
      {children}
    </Box>
  </Paper>
);

export const Statistics: React.FC = () => {
  const [period, setPeriod] = useState('7D');

  const handleExport = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    const dateStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString();

    csvContent += `PERKA ROBOTICS - COMPREHENSIVE ANALYTICS REPORT\n`;
    csvContent += `Generated Date,${dateStr}\n`;
    csvContent += `Generated Time,${timeStr}\n`;
    csvContent += `Report Period,${period}\n\n`;

    csvContent += `EXECUTIVE SUMMARY\n`;
    csvContent += `Metric,Value\n`;
    csvContent += `Total Fleet Efficiency,92%\n`;
    csvContent += `Total Distance,363 km\n\n`;

    csvContent += "ROBOT FLEET DETAILED METRICS\n";
    csvContent += "Robot Name,Distance,Missions,Efficiency,Uptime,Battery Health\n";
    robotPerformanceData.forEach(row => {
      csvContent += `${row.name},${row.distance},${row.missions},${row.efficiency},${row.uptime},${row.batteryHealth}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Perka_Fleet_Report_${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 }, overflowY: 'auto' }}>
      <Container maxWidth="xl">
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={6} flexWrap="wrap" gap={2}>
          <Box>
            <Typography variant="h3" fontWeight={800} gutterBottom sx={{
              letterSpacing: -1,
              background: 'linear-gradient(90deg, #fff, #00E396)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 20px rgba(0, 227, 150, 0.3)'
            }}>
              Analytics & Intelligence
            </Typography>
            <Typography variant="body1" color="#94a3b8" sx={{ fontSize: '1.1rem' }}>
              Deep insights into fleet performance, efficiency, and operational trends
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            <ButtonGroup variant="outlined" sx={{
              '& .MuiButton-root': {
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#94a3b8',
                '&:hover': { borderColor: '#00E396', color: '#00E396', bgcolor: 'rgba(0, 227, 150, 0.05)' }
              },
              '& .Mui-contained': {
                bgcolor: '#3b82f6',
                color: 'white',
                border: 'none',
                '&:hover': { bgcolor: '#2563eb' }
              }
            }}>
              {['24H', '7D', '30D'].map((p) => (
                <Button
                  key={p}
                  onClick={() => setPeriod(p)}
                  variant={period === p ? 'contained' : 'outlined'}
                  sx={period === p ? { bgcolor: '#00E396 !important', color: '#000 !important', fontWeight: 700 } : {}}
                >
                  {p}
                </Button>
              ))}
            </ButtonGroup>
            <Button
              onClick={handleExport}
              variant="outlined"
              startIcon={<Download />}
              sx={{
                borderColor: 'rgba(255,255,255,0.1)',
                color: '#94a3b8',
                fontWeight: 600,
                '&:hover': { borderColor: '#00E396', bgcolor: 'rgba(0, 227, 150, 0.05)', color: '#00E396' }
              }}
            >
              Export Report
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* Success Rate Trend */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <ChartPaper title="Mission Success Rate Trend">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailyMissionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748b" tick={{ fill: '#64748b' }} />
                  <YAxis stroke="#64748b" domain={[0, 100]} tick={{ fill: '#64748b' }} />
                  <RechartsTooltip
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                    itemStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="successRate" name="Success Rate (%)" stroke="#00E396" strokeWidth={3} dot={{ fill: '#00E396', r: 5, strokeWidth: 0 }} activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartPaper>
          </Grid>

          {/* Robot Leaderboard */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <ChartPaper title="Performance Leaderboard">
              <Box>
                {[...robotPerformanceData]
                  .sort((a, b) => b.efficiency - a.efficiency)
                  .map((robot, index) => (
                    <Box key={robot.name} sx={{
                      mb: 2,
                      p: 2,
                      background: 'rgba(15, 23, 42, 0.6)',
                      borderRadius: 2,
                      border: '1px solid rgba(255, 255, 255, 0.05)',
                    }}>
                      <Box display="flex" alignItems="center" gap={2} mb={1}>
                        <Avatar sx={{
                          bgcolor: index === 0 ? '#FEB019' : index === 1 ? '#e2e8f0' : '#CD7F32',
                          color: index === 1 ? '#0f172a' : '#fff',
                          width: 32, height: 32, fontWeight: 700
                        }}>
                          {index === 0 ? <EmojiEvents fontSize="small" /> : index + 1}
                        </Avatar>
                        <Box flex={1}>
                          <Typography variant="body2" color="white" fontWeight={700}>{robot.name}</Typography>
                          <Typography variant="caption" color="#94a3b8">{robot.missions} missions</Typography>
                        </Box>
                        <Chip label={`${robot.efficiency}%`} size="small" sx={{ bgcolor: 'rgba(0, 227, 150, 0.15)', color: '#00E396', fontWeight: 700 }} />
                      </Box>
                      <LinearProgress variant="determinate" value={robot.efficiency} sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(255, 255, 255, 0.1)', '& .MuiLinearProgress-bar': { bgcolor: '#00E396' } }} />
                    </Box>
                  ))}
              </Box>
            </ChartPaper>
          </Grid>

          {/* AI Predictive Maintenance Section */}
          <Grid size={{ xs: 12 }}>
            <Paper elevation={0} sx={{ p: 4, background: 'linear-gradient(135deg, rgba(119, 93, 208, 0.1) 0%, rgba(30, 41, 59, 0.4) 100%)', border: '1px solid rgba(119, 93, 208, 0.3)', borderRadius: 4 }}>
              <Box display="flex" justifyContent="space-between" mb={4}>
                <Box>
                  <Typography variant="h5" color="white" fontWeight={700} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Psychology sx={{ color: '#775DD0', fontSize: 32 }} />
                    AI Predictive Maintenance & Intelligence
                  </Typography>
                  <Typography variant="body2" color="#94a3b8">Proactive analysis of fleet health using deep learning models.</Typography>
                </Box>
                <Chip icon={<AutoGraph sx={{ color: '#775DD0 !important' }} />} label="AI ACTIVE" sx={{ border: '1px solid #775DD0', color: '#775DD0' }} />
              </Box>
              <Grid container spacing={3}>
                {maintenancePredictions.map((predict) => (
                  <Grid size={{ xs: 12, md: 4 }} key={predict.robot}>
                    <Box sx={{ p: 3, background: 'rgba(15, 23, 42, 0.8)', borderRadius: 3, borderLeft: `4px solid ${predict.color}` }}>
                      <Box display="flex" justifyContent="space-between" mb={2}>
                        <Typography variant="h6" color="white" fontWeight={700}>{predict.robot}</Typography>
                        <Chip label={predict.risk} size="small" sx={{ bgcolor: `${predict.color}15`, color: predict.color, fontWeight: 700 }} />
                      </Box>
                      <Typography variant="body2" color="#94a3b8" mb={2}>Predicted Issue: <Box component="span" color="white">{predict.issue}</Box></Typography>
                      <Typography variant="h4" color="white" fontWeight={800}>{predict.daysLeft} <Box component="span" fontSize="1rem" color="#94a3b8">days left (est.)</Box></Typography>
                      <Box mt={2}><LinearProgress variant="determinate" value={predict.confidence} sx={{ height: 4, borderRadius: 2, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: predict.color } }} /></Box>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* AI Strategic Insights Row */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="AI Traffic Bottleneck Forecast">
              <Box>
                {trafficBottleneckForecast.map((item, idx) => (
                  <Box key={idx} sx={{ p: 2, mb: 2, bgcolor: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CircularProgress variant="determinate" value={item.congestionRisk} size={40} sx={{ color: item.status === 'Critical' ? '#FF4560' : item.status === 'Warning' ? '#FEB019' : '#00E396' }} />
                    <Box flex={1}>
                      <Typography variant="body2" color="white" fontWeight={700}>{item.zone}</Typography>
                      <Typography variant="caption" color="#94a3b8">Peak Risk: {item.peakTime}</Typography>
                    </Box>
                    <Chip label={item.status} size="small" sx={{ color: item.status === 'Critical' ? '#FF4560' : '#00E396' }} />
                  </Box>
                ))}
              </Box>
              <Typography variant="caption" color="#64748b" sx={{ fontStyle: 'italic', display: 'block', mt: 1 }}>
                * AI identifies future bottlenecks based on real-time task queues.
              </Typography>
            </ChartPaper>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="AI Energy Optimization Forecast">
              <ResponsiveContainer width="100%" height="90%">
                <AreaChart data={energyData.map((e, i) => ({ ...e, opt: energyOptimizationAi[i].optimized }))}>
                  <XAxis dataKey="time" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                  <Legend />
                  <Area type="monotone" dataKey="consumption" name="Actual (Standard)" stroke="#FEB019" fill="#FEB019" fillOpacity={0.1} strokeDasharray="5 5" />
                  <Area type="monotone" dataKey="opt" name="AI Optimized Plan" stroke="#00E396" fill="#00E396" fillOpacity={0.2} />
                </AreaChart>
              </ResponsiveContainer>
              <Box sx={{ mt: 1, p: 1.5, background: 'rgba(0, 227, 150, 0.05)', borderRadius: 2, border: '1px solid rgba(0, 227, 150, 0.1)' }}>
                <Typography variant="caption" color="#00E396" fontWeight={700}>
                  🚀 AI Insight: Off-peak charging could reduce total energy costs by 18% today.
                </Typography>
              </Box>
            </ChartPaper>
          </Grid>

          <Grid size={{ xs: 12 }}>
            <ChartPaper title="AI Mission Throughput Forecast (Next 7 Days)" height={300}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={missionThroughputForecast}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                  <Legend />
                  <Line type="monotone" dataKey="actual" name="Completed" stroke="#94a3b8" strokeDasharray="3 3" />
                  <Line type="monotone" dataKey="predicted" name="AI Predicted" stroke="#775DD0" strokeWidth={4} dot={{ r: 6, fill: '#775DD0' }} />
                </LineChart>
              </ResponsiveContainer>
            </ChartPaper>
          </Grid>

          {/* Standard Stats Row */}
          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="Mission Stats (Last 7 Days)">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyMissionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                  <XAxis dataKey="day" stroke="#64748b" />
                  <YAxis stroke="#64748b" />
                  <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                  <Bar dataKey="completed" name="Completed" fill="#00E396" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="failed" name="Failed" fill="#FF4560" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartPaper>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="Hourly Fleet Utilization">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={hourlyUtilization}>
                  <XAxis dataKey="hour" stroke="#64748b" />
                  <YAxis stroke="#64748b" domain={[0, 100]} />
                  <Area type="monotone" dataKey="util" name="Utilization (%)" stroke="#775DD0" fill="#775DD0" fillOpacity={0.1} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartPaper>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="Zone Traffic Analysis" height={350}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={zoneTraffic} layout="horizontal">
                  <XAxis type="number" stroke="#64748b" />
                  <YAxis dataKey="zone" type="category" stroke="#64748b" width={100} />
                  <Bar dataKey="visits" name="Total Visits" fill="#00E5FF" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartPaper>
          </Grid>

          <Grid size={{ xs: 12, lg: 6 }}>
            <ChartPaper title="Battery Health Monitor" height={350}>
              <TableContainer>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell sx={{ color: '#94a3b8' }}>Robot</TableCell>
                      <TableCell sx={{ color: '#94a3b8' }}>Health</TableCell>
                      <TableCell sx={{ color: '#94a3b8' }}>Degradation</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {batteryHealthData.map((row) => (
                      <TableRow key={row.robot}>
                        <TableCell sx={{ color: 'white' }}>{row.robot}</TableCell>
                        <TableCell><Typography variant="body2" color="white">{row.health}%</Typography></TableCell>
                        <TableCell><Chip label={`-${row.degradation}%`} size="small" sx={{ color: '#FF4560', bgcolor: 'rgba(255,69,96,0.1)' }} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </ChartPaper>
          </Grid>

        </Grid>
      </Container>
    </Box >
  );
};
