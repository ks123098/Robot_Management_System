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
  LinearProgress,
  IconButton,
  Button,
  ButtonGroup,
  Tooltip as MuiTooltip,
  Divider,
  CircularProgress,
  Alert,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  SmartToy,
  BatteryChargingFull,
  Speed,
  CheckCircle,
  MoreVert,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LocalShipping,
  TrendingUp,
  History,
  Assignment,
  Stop
} from '@mui/icons-material';
import { useRobots } from '../hooks/useRobots';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import { CustomRobotIcon } from '../components/RobotIcon';
import { useRobotContext } from '../contexts/RobotContext';
import { RobotStatus } from '../types/robot.types';

const generateMiniChartData = () =>
  Array.from({ length: 10 }, (_, i) => ({ value: Math.random() * 100 }));

const RobotCard: React.FC<{ robot: any; onEdit: (robot: any) => void; onDelete: (id: string) => void }> = ({ robot, onEdit, onDelete }) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const healthScore = Math.round(
    (robot.battery_level * 0.4) +
    (robot.current_status === 'Error' ? 0 : 30) +
    (Math.random() * 30)
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#00E396';
      case 'Idle': return '#64748b';
      case 'Charging': return '#00E5FF';
      case 'Error': return '#FF4560';
      default: return '#94a3b8';
    }
  };

  const getBatteryColor = (level: number) => {
    if (level > 60) return '#00E396';
    if (level > 30) return '#FEB019';
    return '#FF4560';
  };

  const miniChartData = generateMiniChartData();
  const isCustom = robot.id.startsWith('ROBOT_CUSTOM_');

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        background: 'rgba(30, 41, 59, 0.4)',
        backdropFilter: 'blur(20px)',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        borderRadius: 4,
        position: 'relative',
        overflow: 'hidden',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          borderColor: alpha(getStatusColor(robot.current_status), 0.5)
        }
      }}
    >
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, bgcolor: getStatusColor(robot.current_status) }} />

      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={3}>
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ width: 56, height: 56, bgcolor: alpha(getStatusColor(robot.current_status), 0.15), border: `2px solid ${getStatusColor(robot.current_status)}` }}>
            <CustomRobotIcon sx={{ fontSize: 32, color: getStatusColor(robot.current_status) }} />
          </Avatar>
          <Box>
            <Typography variant="h6" color="white" fontWeight={700}>{robot.name}</Typography>
            <Typography variant="caption" color="#64748b">{isCustom ? 'Manual Entry' : `ID: ${robot.id.slice(0, 8)}...`}</Typography>
          </Box>
        </Box>
        <Box>
          <Chip label={robot.current_status} size="small" sx={{ bgcolor: alpha(getStatusColor(robot.current_status), 0.15), color: getStatusColor(robot.current_status), mr: 1 }} />
          <IconButton size="small" onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ color: '#94a3b8' }}><MoreVert /></IconButton>
        </Box>
      </Box>

      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)} PaperProps={{ sx: { bgcolor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' } }}>
        <MenuItem onClick={() => { onEdit(robot); setAnchorEl(null); }}><ListItemIcon><EditIcon sx={{ color: '#00E396' }} /></ListItemIcon><ListItemText>Edit Robot</ListItemText></MenuItem>
        {isCustom && (
          <MenuItem onClick={() => { onDelete(robot.id); setAnchorEl(null); }}><ListItemIcon><DeleteIcon sx={{ color: '#FF4560' }} /></ListItemIcon><ListItemText sx={{ color: '#FF4560' }}>Delete Robot</ListItemText></MenuItem>
        )}
        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)' }} />
        <MenuItem onClick={() => setAnchorEl(null)}><ListItemIcon><Assignment sx={{ color: '#00E5FF' }} /></ListItemIcon><ListItemText>Assign Task</ListItemText></MenuItem>
      </Menu>

      <Box mb={3}>
        <Box display="flex" justifyContent="space-between" mb={1}>
          <Typography variant="body2" color="#94a3b8">Health Status</Typography>
          <Typography variant="body2" color="white" fontWeight={700}>{healthScore}%</Typography>
        </Box>
        <LinearProgress variant="determinate" value={healthScore} sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: healthScore > 80 ? '#00E396' : '#FEB019' } }} />
      </Box>

      <Grid container spacing={2} mb={3}>
        <Grid size={{ xs: 6 }}>
          <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 0.5 }}><BatteryChargingFull sx={{ fontSize: 14 }} /> Battery</Typography>
            <Typography variant="h6" color="white" fontWeight={700}>{Math.round(robot.battery_level)}%</Typography>
          </Box>
        </Grid>
        <Grid size={{ xs: 6 }}>
          <Box sx={{ p: 1.5, background: 'rgba(15, 23, 42, 0.6)', borderRadius: 2 }}>
            <Typography variant="caption" sx={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 0.5 }}><LocalShipping sx={{ fontSize: 14 }} /> Projects</Typography>
            <Typography variant="h6" color="white" fontWeight={700}>{Math.floor(Math.random() * 50)}</Typography>
          </Box>
        </Grid>
      </Grid>

      <Box sx={{ pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="caption" color="#64748b">Efficiency</Typography>
        <Typography variant="caption" color="#00E396" fontWeight={700}>98.2%</Typography>
      </Box>
    </Paper>
  );
};

export const Robots: React.FC = () => {
  const { data: robotsData, isLoading: apiLoading } = useRobots();
  const { customRobots, updateRobot, deleteRobot } = useRobotContext();
  const [filterStatus, setFilterStatus] = useState<string>('All');

  // Editing State
  const [editingRobot, setEditingRobot] = useState<any>(null);
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState<RobotStatus>('Idle');

  const allRobots = [...(robotsData?.robots || []), ...customRobots];
  const filteredRobots = filterStatus === 'All'
    ? allRobots
    : allRobots.filter(r => r.current_status === filterStatus);

  const handleOpenEdit = (robot: any) => {
    setEditingRobot(robot);
    setEditName(robot.name);
    setEditStatus(robot.current_status);
  };

  const handleSaveEdit = () => {
    if (editingRobot) {
      updateRobot(editingRobot.id, {
        name: editName,
        current_status: editStatus
      });
      setEditingRobot(null);
    }
  };

  if (apiLoading) {
    return <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: '#050b14' }}><CircularProgress sx={{ color: '#00E396' }} /></Box>;
  }

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 }, overflowY: 'auto' }}>
      <Container maxWidth="xl">
        <Box mb={6}>
          <Typography variant="h3" fontWeight={800} sx={{ background: 'linear-gradient(90deg, #fff, #00E396)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Fleet Control Center</Typography>
          <Typography variant="body1" color="#94a3b8">Manage and monitor all autonomous units in your facility.</Typography>
        </Box>

        <Box display="flex" justifyContent="space-between" mb={4} flexWrap="wrap" gap={2}>
          <ButtonGroup variant="outlined">
            {['All', 'Active', 'Idle', 'Charging', 'Error'].map(status => (
              <Button key={status} onClick={() => setFilterStatus(status)} sx={{ color: filterStatus === status ? '#000' : '#94a3b8', bgcolor: filterStatus === status ? '#00E396' : 'transparent', '&:hover': { bgcolor: filterStatus === status ? '#00b87a' : 'rgba(0,227,150,0.1)' } }}>{status}</Button>
            ))}
          </ButtonGroup>
          <Chip label={`Fleet: ${allRobots.length} Units`} sx={{ bgcolor: 'rgba(0,227,150,0.1)', color: '#00E396', fontWeight: 700 }} />
        </Box>

        <Grid container spacing={3}>
          {filteredRobots.map(robot => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={robot.id}>
              <RobotCard robot={robot} onEdit={handleOpenEdit} onDelete={deleteRobot} />
            </Grid>
          ))}
        </Grid>

        {/* Edit Dialog */}
        <Dialog open={!!editingRobot} onClose={() => setEditingRobot(null)} PaperProps={{ sx: { bgcolor: '#0f172a', color: '#fff', borderRadius: 3, p: 2 } }}>
          <DialogTitle sx={{ fontWeight: 800 }}>Edit Robot: {editingRobot?.name}</DialogTitle>
          <DialogContent sx={{ mt: 1 }}>
            <TextField fullWidth label="Unit Name" value={editName} onChange={(e) => setEditName(e.target.value)} sx={{ mb: 3, '& .MuiOutlinedInput-root': { color: '#fff', '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' } } }} />
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel sx={{ color: '#94a3b8' }}>Operating Status</InputLabel>
              <Select value={editStatus} label="Operating Status" onChange={(e) => setEditStatus(e.target.value as RobotStatus)} sx={{ color: '#fff', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }}>
                {['Active', 'Idle', 'Charging', 'Maintenance', 'Error'].map(s => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </Select>
            </FormControl>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditingRobot(null)} sx={{ color: '#94a3b8' }}>Cancel</Button>
            <Button onClick={handleSaveEdit} variant="contained" sx={{ bgcolor: '#00E396', color: '#000', fontWeight: 700 }}>Save Changes</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};
