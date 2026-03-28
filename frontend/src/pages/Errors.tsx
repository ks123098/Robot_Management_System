import React, { useState } from 'react';
import {
    Container,
    Box,
    Typography,
    Paper,
    Grid,
    alpha,
    Chip,
    Avatar,
    IconButton,
    Button,
    ButtonGroup,
    Divider,
    CircularProgress,
    Alert,
    LinearProgress,
    Menu,
    MenuItem,
    ListItemIcon,
    ListItemText
} from '@mui/material';
import {
    Error as ErrorIcon,
    Warning,
    Info,
    CheckCircle,
    MoreVert,
    Build,
    Delete,
    Archive,
    Speed,
    Schedule
} from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import apiClient from '../api/client';
import { formatDistanceToNow } from 'date-fns';
import {
    BarChart,
    Bar,
    ResponsiveContainer,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Legend,
    PieChart,
    Pie,
    Cell
} from 'recharts';

// Dummy data for error analytics
const errorTrendData = [
    { day: 'Mon', critical: 2, high: 5, medium: 8, low: 12 },
    { day: 'Tue', critical: 1, high: 3, medium: 6, low: 10 },
    { day: 'Wed', critical: 3, high: 7, medium: 10, low: 15 },
    { day: 'Thu', critical: 0, high: 2, medium: 4, low: 8 },
    { day: 'Fri', critical: 1, high: 4, medium: 7, low: 11 },
    { day: 'Sat', critical: 0, high: 1, medium: 3, low: 5 },
    { day: 'Sun', critical: 0, high: 2, medium: 4, low: 6 }
];

const errorCategoryData = [
    { name: 'Hardware', value: 12, color: '#FF4560' },
    { name: 'Software', value: 28, color: '#FEB019' },
    { name: 'Network', value: 15, color: '#00E5FF' },
    { name: 'Operational', value: 8, color: '#775DD0' }
];

const systemHealthMetrics = [
    { component: 'CPU Usage', value: 45, status: 'good' },
    { component: 'Memory', value: 68, status: 'warning' },
    { component: 'Disk I/O', value: 32, status: 'good' },
    { component: 'Network', value: 89, status: 'critical' }
];

const ErrorCard: React.FC<{ alarm: any }> = ({ alarm }) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

    const getSeverityColor = (severity: string) => {
        switch (severity) {
            case 'Critical': return '#FF4560';
            case 'Warning': return '#FEB019';
            case 'Info': return '#00E5FF';
            default: return '#94a3b8';
        }
    };

    const getSeverityIcon = (severity: string) => {
        switch (severity) {
            case 'Critical': return <ErrorIcon />;
            case 'Warning': return <Warning />;
            case 'Info': return <Info />;
            default: return <Info />;
        }
    };

    const getErrorType = () => {
        const types = ['Hardware', 'Software', 'Network', 'Operational'];
        return types[Math.floor(Math.random() * types.length)];
    };

    const errorType = getErrorType();
    const resolutionTime = Math.floor(Math.random() * 120) + 10;

    return (
        <Paper
            elevation={0}
            sx={{
                p: 3,
                background: 'rgba(30, 41, 59, 0.4)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                borderLeft: `4px solid ${getSeverityColor(alarm.severity)}`,
                borderRadius: 3,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                '&:hover': {
                    transform: 'translateX(4px)',
                    boxShadow: `0 8px 20px ${alpha(getSeverityColor(alarm.severity), 0.3)}`,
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
                            bgcolor: alpha(getSeverityColor(alarm.severity), 0.15),
                            color: getSeverityColor(alarm.severity),
                            boxShadow: `0 0 20px ${alpha(getSeverityColor(alarm.severity), 0.3)}`
                        }}
                    >
                        {getSeverityIcon(alarm.severity)}
                    </Avatar>
                    <Box>
                        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                            <Typography variant="h6" color="white" fontWeight={700}>
                                {alarm.message}
                            </Typography>
                            <Chip
                                label={alarm.severity}
                                size="small"
                                sx={{
                                    bgcolor: alpha(getSeverityColor(alarm.severity), 0.15),
                                    color: getSeverityColor(alarm.severity),
                                    fontWeight: 700,
                                    fontSize: '0.7rem',
                                    border: `1px solid ${alpha(getSeverityColor(alarm.severity), 0.3)}`,
                                    boxShadow: `0 0 10px ${alpha(getSeverityColor(alarm.severity), 0.2)}`
                                }}
                            />
                        </Box>
                        <Typography variant="caption" color="#64748b">
                            {formatDistanceToNow(new Date(alarm.timestamp), { addSuffix: true })}
                            {alarm.robot_id && ` • Robot: ${alarm.robot_id.slice(0, 8)}`}
                        </Typography>
                    </Box>
                </Box>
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
                        <ListItemIcon><Build sx={{ color: '#00E396' }} /></ListItemIcon>
                        <ListItemText sx={{ color: 'white' }}>Resolve</ListItemText>
                    </MenuItem>
                    <MenuItem onClick={() => setAnchorEl(null)}>
                        <ListItemIcon><Archive sx={{ color: '#00E5FF' }} /></ListItemIcon>
                        <ListItemText sx={{ color: 'white' }}>Archive</ListItemText>
                    </MenuItem>
                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
                    <MenuItem onClick={() => setAnchorEl(null)}>
                        <ListItemIcon><Delete sx={{ color: '#FF4560' }} /></ListItemIcon>
                        <ListItemText sx={{ color: '#FF4560' }}>Delete</ListItemText>
                    </MenuItem>
                </Menu>
            </Box>

            <Grid container spacing={2} mb={2}>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <Typography variant="caption" color="#64748b">Type</Typography>
                        <Typography variant="body2" color="white" fontWeight={600} mt={0.5}>
                            {errorType}
                        </Typography>
                    </Box>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <Typography variant="caption" color="#64748b">Est. Resolution</Typography>
                        <Typography variant="body2" color="white" fontWeight={600} mt={0.5}>
                            {resolutionTime}m
                        </Typography>
                    </Box>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <Typography variant="caption" color="#64748b">Status</Typography>
                        <Typography variant="body2" color={alarm.is_active ? '#FEB019' : '#00E396'} fontWeight={600} mt={0.5}>
                            {alarm.is_active ? 'Active' : 'Resolved'}
                        </Typography>
                    </Box>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2, border: '1px solid rgba(255, 255, 255, 0.05)' }}>
                        <Typography variant="caption" color="#64748b">Occurrences</Typography>
                        <Typography variant="body2" color="white" fontWeight={600} mt={0.5}>
                            {Math.floor(Math.random() * 5) + 1}x
                        </Typography>
                    </Box>
                </Grid>
            </Grid>

            <Box
                sx={{
                    p: 2,
                    background: 'rgba(0, 229, 255, 0.1)',
                    borderRadius: 2,
                    border: '1px solid rgba(0, 229, 255, 0.3)'
                }}
            >
                <Typography variant="caption" color="#00E5FF" fontWeight={700}>
                    💡 Suggested Action:
                </Typography>
                <Typography variant="body2" color="white" mt={0.5}>
                    {alarm.severity === 'Critical'
                        ? 'Immediate attention required. Check system logs and restart affected components.'
                        : 'Monitor the situation. Consider scheduling maintenance during off-peak hours.'}
                </Typography>
            </Box>
        </Paper>
    );
};

export const Errors: React.FC = () => {
    const { data: alarmsData, isLoading, error } = useQuery({
        queryKey: ['alarms'],
        queryFn: async () => {
            const response = await apiClient.get('/alarms/');
            return response.data;
        }
    });

    const [filterSeverity, setFilterSeverity] = useState<string>('All');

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
                    Failed to load system diagnostics.
                </Alert>
            </Box>
        );
    }

    const alarms = alarmsData?.alarms || [];
    const filteredAlarms = filterSeverity === 'All'
        ? alarms
        : alarms.filter((a: any) => a.severity === filterSeverity);

    const criticalCount = alarms.filter((a: any) => a.severity === 'Critical').length;
    const warningCount = alarms.filter((a: any) => a.severity === 'Warning').length;
    const infoCount = alarms.filter((a: any) => a.severity === 'Info').length;
    const activeCount = alarms.filter((a: any) => a.is_active).length;
    const avgResolutionTime = 45;
    const systemHealth = criticalCount === 0 ? 'Excellent' : criticalCount < 3 ? 'Good' : 'Needs Attention';

    return (
        <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 }, overflowY: 'auto' }}>
            <Container maxWidth="xl">
                {/* Header */}
                <Box mb={6}>
                    <Typography variant="h3" fontWeight={800} gutterBottom sx={{
                        letterSpacing: -1,
                        background: 'linear-gradient(90deg, #fff, #FF4560)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textShadow: '0 0 20px rgba(255, 69, 96, 0.3)'
                    }}>
                        System Diagnostics & Health
                    </Typography>
                    <Typography variant="body1" color="#94a3b8" sx={{ fontSize: '1.1rem' }}>
                        Monitor system errors, performance metrics, and operational health
                    </Typography>
                </Box>

                {/* Summary Cards */}
                <Grid container spacing={3} mb={4}>
                    <Grid size={{ xs: 6, sm: 3 }}>
                        <Paper elevation={0} sx={{
                            p: 2,
                            background: 'rgba(255, 69, 96, 0.1)',
                            border: '1px solid rgba(255, 69, 96, 0.3)',
                            borderRadius: 3,
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 0 20px rgba(255, 69, 96, 0.1)',
                            transition: 'all 0.3s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(255, 69, 96, 0.2)' }
                        }}>
                            <Typography variant="caption" color="#94a3b8" fontWeight={600}>Critical Issues</Typography>
                            <Typography variant="h4" color="#FF4560" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(255, 69, 96, 0.5)' }}>{criticalCount}</Typography>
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
                            <Typography variant="caption" color="#94a3b8" fontWeight={600}>Warnings</Typography>
                            <Typography variant="h4" color="#FEB019" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(254, 176, 25, 0.5)' }}>{warningCount}</Typography>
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
                            <Typography variant="caption" color="#94a3b8" fontWeight={600}>Active Alerts</Typography>
                            <Typography variant="h4" color="#00E5FF" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(0, 229, 255, 0.5)' }}>{activeCount}</Typography>
                        </Paper>
                    </Grid>
                    <Grid size={{ xs: 6, sm: 3 }}>
                        <Paper elevation={0} sx={{
                            p: 2,
                            background: 'rgba(0, 227, 150, 0.1)',
                            border: '1px solid rgba(0, 227, 150, 0.3)',
                            borderRadius: 3,
                            backdropFilter: 'blur(10px)',
                            boxShadow: '0 0 20px rgba(0, 227, 150, 0.1)',
                            transition: 'all 0.3s',
                            '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 0 30px rgba(0, 227, 150, 0.2)' }
                        }}>
                            <Typography variant="caption" color="#94a3b8" fontWeight={600}>System Health</Typography>
                            <Typography variant="h6" color="#00E396" fontWeight={700} sx={{ textShadow: '0 0 10px rgba(0, 227, 150, 0.5)' }}>{systemHealth}</Typography>
                        </Paper>
                    </Grid>
                </Grid>

                {/* Analytics Row */}
                <Grid container spacing={3} mb={4}>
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
                            <Typography variant="h6" color="white" fontWeight={700} mb={3} display="flex" alignItems="center" gap={1}>
                                <Box component="span" sx={{ width: 4, height: 24, bgcolor: '#FF4560', borderRadius: 1 }} />
                                Error Trend (Last 7 Days)
                            </Typography>
                            <ResponsiveContainer width="100%" height="85%">
                                <BarChart data={errorTrendData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                    <XAxis dataKey="day" stroke="#64748b" tick={{ fill: '#64748b' }} />
                                    <YAxis stroke="#64748b" tick={{ fill: '#64748b' }} />
                                    <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8, color: '#fff' }} />
                                    <Legend />
                                    <Bar dataKey="critical" name="Critical" stackId="a" fill="#FF4560" />
                                    <Bar dataKey="high" name="High" stackId="a" fill="#FEB019" />
                                    <Bar dataKey="medium" name="Medium" stackId="a" fill="#00E5FF" />
                                    <Bar dataKey="low" name="Low" stackId="a" fill="#00E396" />
                                </BarChart>
                            </ResponsiveContainer>
                        </Paper>
                    </Grid>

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
                            <Typography variant="h6" color="white" fontWeight={700} mb={2}>
                                Error Categories
                            </Typography>
                            <Box sx={{ height: 180, width: '100%' }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={errorCategoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={45}
                                            outerRadius={70}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {errorCategoryData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.95)', borderColor: '#334155', borderRadius: 8 }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </Box>
                            <Box mt={1} sx={{
                                height: 120,
                                overflowY: 'auto',
                                pr: 1,
                                '&::-webkit-scrollbar': { width: '4px' },
                                '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(255,255,255,0.1)', borderRadius: 2 }
                            }}>
                                {errorCategoryData.map((item) => (
                                    <Box key={item.name} display="flex" justifyContent="space-between" alignItems="center" mb={1} px={2} py={0.5} borderRadius={1} sx={{ '&:hover': { bgcolor: 'rgba(255,255,255,0.03)' } }}>
                                        <Box display="flex" alignItems="center" gap={1.5}>
                                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color, boxShadow: `0 0 10px ${item.color}` }} />
                                            <Typography variant="body2" color="#94a3b8" fontWeight={500}>{item.name}</Typography>
                                        </Box>
                                        <Typography variant="body2" color="white" fontWeight={700}>{item.value}</Typography>
                                    </Box>
                                ))}
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>

                {/* System Health Metrics */}
                <Grid container spacing={3} mb={4}>
                    <Grid size={{ xs: 12 }}>
                        <Paper elevation={0} sx={{
                            p: 3,
                            background: 'rgba(30, 41, 59, 0.4)',
                            backdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255, 255, 255, 0.1)',
                            borderRadius: 4,
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
                        }}>
                            <Box display="flex" alignItems="center" gap={1} mb={3}>
                                <Speed sx={{ color: '#00E5FF' }} />
                                <Typography variant="h6" color="white" fontWeight={700}>
                                    System Performance Metrics
                                </Typography>
                            </Box>
                            <Grid container spacing={3}>
                                {systemHealthMetrics.map((metric) => (
                                    <Grid size={{ xs: 12, sm: 6, md: 3 }} key={metric.component}>
                                        <Box>
                                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                                <Typography variant="body2" color="#94a3b8" fontWeight={600}>{metric.component}</Typography>
                                                <Typography
                                                    variant="body2"
                                                    color={metric.status === 'critical' ? '#FF4560' : metric.status === 'warning' ? '#FEB019' : '#00E396'}
                                                    fontWeight={700}
                                                >
                                                    {metric.value}%
                                                </Typography>
                                            </Box>
                                            <LinearProgress
                                                variant="determinate"
                                                value={metric.value}
                                                sx={{
                                                    height: 8,
                                                    borderRadius: 4,
                                                    bgcolor: 'rgba(255, 255, 255, 0.1)',
                                                    '& .MuiLinearProgress-bar': {
                                                        bgcolor: metric.status === 'critical' ? '#FF4560' : metric.status === 'warning' ? '#FEB019' : '#00E396',
                                                        borderRadius: 4,
                                                        boxShadow: `0 0 10px ${metric.status === 'critical' ? '#FF4560' : metric.status === 'warning' ? '#FEB019' : '#00E396'}`
                                                    }
                                                }}
                                            />
                                        </Box>
                                    </Grid>
                                ))}
                            </Grid>
                        </Paper>
                    </Grid>
                </Grid>

                {/* Filters */}
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={2}>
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
                        {['All', 'Critical', 'Warning', 'Info'].map(severity => (
                            <Button
                                key={severity}
                                onClick={() => setFilterSeverity(severity)}
                                className={filterSeverity === severity ? 'Mui-selected' : ''}
                            >
                                {severity}
                            </Button>
                        ))}
                    </ButtonGroup>
                    <Chip
                        icon={<Schedule />}
                        label={`Avg Resolution: ${avgResolutionTime}m`}
                        sx={{
                            bgcolor: 'rgba(0, 229, 255, 0.15)',
                            color: '#00E5FF',
                            fontWeight: 700,
                            border: '1px solid rgba(0, 229, 255, 0.3)',
                            boxShadow: '0 0 15px rgba(0, 229, 255, 0.2)'
                        }}
                    />
                </Box>

                {/* Error List */}
                <Grid container spacing={3}>
                    {filteredAlarms.length > 0 ? (
                        filteredAlarms.map((alarm: any) => (
                            <Grid size={{ xs: 12 }} key={alarm.id}>
                                <ErrorCard alarm={alarm} />
                            </Grid>
                        ))
                    ) : (
                        <Grid size={{ xs: 12 }}>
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
                                <CheckCircle sx={{ fontSize: 64, color: '#00E396', mb: 2 }} />
                                <Typography variant="h6" color="white" fontWeight={700}>
                                    All Systems Operational
                                </Typography>
                                <Typography variant="body2" color="#64748b" mt={1}>
                                    No active errors or warnings detected
                                </Typography>
                            </Paper>
                        </Grid>
                    )}
                </Grid>
            </Container>
        </Box>
    );
};
