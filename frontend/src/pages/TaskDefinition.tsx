import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Chip,
  Divider,
  Grid,
  alpha,
  Avatar,
  IconButton,
  Slider,
  Tooltip,
  LinearProgress
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { useRobots } from '../hooks/useRobots';
import { useWaypoints, useZones } from '../hooks/useMapData'; // Added useZones
import { missionApi } from '../api/missionApi';
import { mapApi } from '../api/mapApi'; // Added mapApi import
import { useCustomWaypoints } from '../contexts/WaypointContext';
import apiClient from '../api/client';
import { TaskTemplate } from '../types/mission.types';
import { MissionOrderCreator } from '../components/MissionOrderCreator';
import {
  SmartToy,
  Flag,
  Speed,
  Timer,
  Route,
  AddLocationAlt,
  Save,
  PlayArrow,
  BatteryChargingFull,
  SettingsSuggest,
  DeleteOutline
} from '@mui/icons-material';

interface SystemConfig {
  max_global_speed: number;
  min_battery_level_for_mission: number;
  telemetry_interval_seconds: number;
}

export const TaskDefinition: React.FC = () => {
  const { data: robotsData, isLoading: robotsLoading, error: robotsError } = useRobots();
  const { data: backendWaypoints, isLoading: waypointsLoading, error: waypointsError } = useWaypoints();
  const { data: zones } = useZones(); // Fetch zones
  const { customWaypoints } = useCustomWaypoints();

  const waypoints = [
    ...(backendWaypoints || []),
    ...(customWaypoints || [])
  ];
  const { data: systemConfig } = useQuery<SystemConfig>({
    queryKey: ['system-config'],
    queryFn: async () => {
      const response = await apiClient.get('/config/');
      return response.data;
    }
  });
  const { data: templatesData } = useQuery<TaskTemplate[]>({
    queryKey: ['task-templates'],
    queryFn: async () => {
      const response = await missionApi.getTaskTemplates();
      return response.templates;
    },
  });

  const [robotId, setRobotId] = useState<string>('');
  const [missionType, setMissionType] = useState<'goal' | 'patrol'>('goal');
  const [goalWaypointId, setGoalWaypointId] = useState<string>('');
  const [patrolWaypointIds, setPatrolWaypointIds] = useState<string[]>([]);
  const [priority, setPriority] = useState<string>('5');
  const [maxSpeed, setMaxSpeed] = useState<string>('');
  const [estimatedDuration, setEstimatedDuration] = useState<string>('5');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const robots = robotsData?.robots || [];
  const templates: TaskTemplate[] = (templatesData || []).filter((t: TaskTemplate) => t.is_active);

  const isLoading = robotsLoading || waypointsLoading;
  const hasError = robotsError || waypointsError;

  const waypointById = new Map<string, any>();
  waypoints.forEach((wp: any) => waypointById.set(wp.id, wp));

  const priorityValue = Number(priority) || 5;
  const maxSpeedValue = Number(maxSpeed) || (systemConfig ? systemConfig.max_global_speed : 1.0);
  const estimatedDurationValue = Number(estimatedDuration) || 5;

  const speedTooHigh = !!systemConfig && maxSpeedValue > systemConfig.max_global_speed;

  const currentWaypointIds = missionType === 'goal'
    ? goalWaypointId ? [goalWaypointId] : []
    : patrolWaypointIds;

  const routeWaypoints = currentWaypointIds
    .map((id) => waypointById.get(id))
    .filter(Boolean);

  // Calculate Distance including Robot Position
  const selectedRobot = robots.find((r: any) => r.id === robotId);
  const robotStartPoint = selectedRobot && selectedRobot.current_position_id
    ? waypointById.get(selectedRobot.current_position_id)
    : null;

  // Points used for calculation: [RobotPos, ...MissionPoints]
  const calculationPoints = robotStartPoint
    ? [robotStartPoint, ...routeWaypoints]
    : routeWaypoints;

  let routeLengthMeters = 0;
  // We need at least 2 points to calculate distance
  if (calculationPoints.length > 1) {
    for (let i = 1; i < calculationPoints.length; i += 1) {
      const prev = calculationPoints[i - 1];
      const curr = calculationPoints[i];
      const dx = curr.x - prev.x;
      const dy = curr.y - prev.y;
      routeLengthMeters += Math.sqrt(dx * dx + dy * dy);
    }
  }

  const applyTemplate = (template: TaskTemplate) => {
    setMissionType(template.mission_type === 'patrol' ? 'patrol' : 'goal');
    setPriority(String(template.priority));
    setMaxSpeed(template.max_speed ? String(template.max_speed) : '');
    setEstimatedDuration(
      template.estimated_duration_minutes != null
        ? String(template.estimated_duration_minutes)
        : ''
    );

    if (template.mission_type === 'goal') {
      const firstStep = template.steps[0];
      if (firstStep) {
        setGoalWaypointId(firstStep.target_waypoint_id);
        setPatrolWaypointIds([]);
      }
    } else {
      const ids = template.steps.map((s) => s.target_waypoint_id);
      setPatrolWaypointIds(ids);
      if (ids.length > 0) {
        setGoalWaypointId('');
      }
    }
  };

  const handleTemplateChange = (value: string) => {
    setSelectedTemplateId(value);
    const template = templates.find((t) => t.id === value);
    if (template) {
      applyTemplate(template);
    }
  };

  const handleSubmit = async () => {
    const isAutoAssign = robotId === 'AUTO_ASSIGN';
    if (!robotId) return;

    try {
      setSubmitting(true);
      setErrorMessage(null);
      setSuccessMessage(null);

      // 1. Sync Custom Waypoints to Backend
      const targetIds = missionType === 'goal'
        ? (goalWaypointId ? [goalWaypointId] : [])
        : patrolWaypointIds;

      const backendIds = new Set((backendWaypoints || []).map((wp: any) => wp.id));

      for (const id of targetIds) {
        // If waypoint is NOT in backend but IS in custom waypoints, sync it
        if (!backendIds.has(id)) {
          const customWp = customWaypoints.find(wp => wp.id === id);
          if (customWp) {
            try {
              // Determine Zone ID based on coordinates (Hardcoded map dimensions matches MapView)
              let assignedZoneId = null;
              const mapWidth = 50;
              const mapHeight = 40;
              // Charging Zone: left 65%, top 45%, w 25%, h 25%
              const chargeZoneRect = {
                x1: mapWidth * 0.65,
                x2: mapWidth * (0.65 + 0.25),
                y1: mapHeight * 0.45,
                y2: mapHeight * (0.45 + 0.25)
              };

              if (
                customWp.x >= chargeZoneRect.x1 && customWp.x <= chargeZoneRect.x2 &&
                customWp.y >= chargeZoneRect.y1 && customWp.y <= chargeZoneRect.y2
              ) {
                const chargingZone = zones?.find(z => z.type === 'Charging' || z.name.toLowerCase().includes('charg'));
                if (chargingZone) {
                  assignedZoneId = chargingZone.id;
                }
              }

              await mapApi.createWaypoint({
                id: customWp.id,
                x: customWp.x,
                y: customWp.y,
                orientation_deg: 0,
                zone_id: assignedZoneId, // Use detected zone ID
                map_layout_id: 'default'
              });
            } catch (err) {
              console.warn(`Failed to sync waypoint ${id} to backend.`, err);
            }
          }
        }
      }

      // 2. Create Mission
      const missionPayload: Partial<any> = {
        id: `${missionType}-${Date.now()}`,
        priority: priorityValue,
        max_speed: maxSpeedValue,
        estimated_duration_minutes: estimatedDurationValue,
        steps:
          missionType === 'goal'
            ? [
              {
                sequence_no: 1,
                target_waypoint_id: goalWaypointId,
                action_type: 'GO_TO_WAYPOINT',
                completed: false
              }
            ]
            : patrolWaypointIds.map((id, index) => ({
              sequence_no: index + 1,
              target_waypoint_id: id,
              action_type: 'PATROL_WAYPOINT',
              completed: false
            })),
      };

      if (isAutoAssign) {
        await missionApi.assignMissionToBestRobot(missionPayload);
        setSuccessMessage('Mission successfully created and auto-assigned.');
      } else {
        missionPayload.robot_id = robotId;
        missionPayload.status = 'Assigned';
        await missionApi.createMission(missionPayload);
        setSuccessMessage('Mission successfully created and assigned to robot.');
      }
    } catch (e: any) {
      const detail = e.response?.data?.detail || 'An error occurred while creating the mission.';
      setErrorMessage(detail);
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <CircularProgress sx={{ color: '#00E396' }} />
      </Box>
    );
  }

  if (hasError) {
    return (
      <Box p={4} bgcolor="#0f172a" minHeight="100vh">
        <Alert severity="error" variant="filled">Failed to load mission data.</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', p: { xs: 2, md: 4 } }}>
      <Container maxWidth="xl">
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
              Mission Composer
            </Typography>
            <Typography variant="body1" color="#94a3b8">
              Create, configure, and assign complex robot missions
            </Typography>
          </Box>
          <Box display="flex" gap={2}>
            {successMessage && (
              <Chip
                label={successMessage}
                color="success"
                variant="outlined"
                onDelete={() => setSuccessMessage(null)}
                sx={{ bgcolor: alpha('#10b981', 0.1) }}
              />
            )}
            <Button
              variant="contained"
              startIcon={<PlayArrow />}
              onClick={handleSubmit}
              disabled={submitting || !robotId || (missionType === 'goal' && !goalWaypointId) || (missionType === 'patrol' && patrolWaypointIds.length === 0) || speedTooHigh}
              sx={{
                background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
                py: 1.5, px: 4, borderRadius: 3, fontWeight: 700, color: '#000',
                '&:hover': { background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)', boxShadow: '0 6px 20px 0 rgba(0, 227, 150, 0.6)' }
              }}
            >
              Start Mission
            </Button>
          </Box>
        </Box>

        <Grid container spacing={3}>
          {/* LEFT PANEL: Mission Config */}
          <Grid size={{ xs: 12, lg: 8 }}>
            <Paper elevation={0} sx={{
              p: 4,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              mb: 3,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 8px 10px -6px rgba(0, 0, 0, 0.2)'
            }}>
              <Typography variant="h6" color="white" fontWeight={600} mb={3} display="flex" alignItems="center" gap={1}>
                <SettingsSuggest sx={{ color: '#00E396', filter: 'drop-shadow(0 0 5px rgba(0,227,150,0.5))' }} /> Mission Settings
              </Typography>

              {/* Templates */}
              <Box mb={4}>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <Typography variant="subtitle2" color="#94a3b8">Quick Templates</Typography>
                  <MissionOrderCreator />
                </Box>
                <Grid container spacing={2}>
                  {templates.map(t => (
                    <Grid size={{ xs: 6, sm: 4, md: 3 }} key={t.id}>
                      <Button
                        fullWidth
                        variant={selectedTemplateId === t.id ? 'contained' : 'outlined'}
                        onClick={() => handleTemplateChange(t.id)}
                        sx={{
                          justifyContent: 'flex-start',
                          textAlign: 'left',
                          borderColor: selectedTemplateId === t.id ? '#00E396' : 'rgba(255,255,255,0.1)',
                          color: selectedTemplateId === t.id ? '#000' : '#94a3b8',
                          bgcolor: selectedTemplateId === t.id ? '#00E396' : 'rgba(255,255,255,0.02)',
                          textTransform: 'none',
                          fontWeight: selectedTemplateId === t.id ? 700 : 400,
                          '&:hover': { bgcolor: selectedTemplateId === t.id ? '#00c482' : 'rgba(255,255,255,0.05)' }
                        }}
                      >
                        {t.name}
                      </Button>
                    </Grid>
                  ))}
                  <Grid size={{ xs: 6, sm: 4, md: 3 }}>
                    <Button fullWidth variant="outlined" sx={{ borderStyle: 'dashed', borderColor: '#475569', color: '#64748b' }}>
                      + Save New
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              <Divider sx={{ borderColor: '#334155', mb: 4 }} />

              {/* Mission Type & Priority */}
              <Grid container spacing={4} mb={4}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="#94a3b8" mb={2}>Mission Type</Typography>
                  <Box display="flex" gap={2}>
                    <Button
                      fullWidth
                      variant={missionType === 'goal' ? 'contained' : 'outlined'}
                      onClick={() => setMissionType('goal')}
                      startIcon={<Flag />}
                      sx={{
                        py: 2,
                        bgcolor: missionType === 'goal' ? alpha('#00E396', 0.15) : 'transparent',
                        color: missionType === 'goal' ? '#00E396' : '#64748b',
                        borderColor: missionType === 'goal' ? '#00E396' : 'rgba(255,255,255,0.1)',
                        '&:hover': { bgcolor: alpha('#00E396', 0.25) }
                      }}
                    >
                      Target Goal
                    </Button>
                    <Button
                      fullWidth
                      variant={missionType === 'patrol' ? 'contained' : 'outlined'}
                      onClick={() => setMissionType('patrol')}
                      startIcon={<Route />}
                      sx={{
                        py: 2,
                        bgcolor: missionType === 'patrol' ? alpha('#00E5FF', 0.15) : 'transparent',
                        color: missionType === 'patrol' ? '#00E5FF' : '#64748b',
                        borderColor: missionType === 'patrol' ? '#00E5FF' : 'rgba(255,255,255,0.1)',
                        '&:hover': { bgcolor: alpha('#00E5FF', 0.25) }
                      }}
                    >
                      Patrol Route
                    </Button>
                  </Box>
                </Grid>

                <Grid size={{ xs: 12, md: 6 }}>
                  <Typography variant="subtitle2" color="#94a3b8" mb={2}>Priority Level</Typography>
                  <Box sx={{ px: 2 }}>
                    <Slider
                      value={priorityValue}
                      min={1}
                      max={10}
                      step={1}
                      onChange={(_, v) => setPriority(String(v))}
                      marks
                      valueLabelDisplay="auto"
                      sx={{ color: priorityValue > 7 ? '#ef4444' : priorityValue > 4 ? '#f59e0b' : '#10b981' }}
                    />
                    <Box display="flex" justifyContent="space-between" mt={1}>
                      <Typography variant="caption" color="#64748b">Low</Typography>
                      <Typography variant="caption" color="#64748b">Normal</Typography>
                      <Typography variant="caption" color="#64748b">Critical</Typography>
                    </Box>
                  </Box>
                </Grid>
              </Grid>

              {/* Parameters */}
              <Grid container spacing={3} mb={4}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Max Speed (m/s)"
                    type="number"
                    value={maxSpeed}
                    onChange={(e) => setMaxSpeed(e.target.value)}
                    error={speedTooHigh}
                    helperText={speedTooHigh ? `System Limit: ${systemConfig?.max_global_speed}` : ''}
                    InputProps={{
                      startAdornment: <Speed sx={{ color: '#64748b', mr: 1 }} />,
                      sx: { bgcolor: alpha('#000', 0.2), color: 'white' }
                    }}
                    InputLabelProps={{ style: { color: '#94a3b8' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#334155' } } }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Estimated Duration (min)"
                    type="number"
                    value={estimatedDuration}
                    onChange={(e) => setEstimatedDuration(e.target.value)}
                    InputProps={{
                      startAdornment: <Timer sx={{ color: '#64748b', mr: 1 }} />,
                      sx: { bgcolor: alpha('#000', 0.2), color: 'white' }
                    }}
                    InputLabelProps={{ style: { color: '#94a3b8' } }}
                    sx={{ '& .MuiOutlinedInput-root': { '& fieldset': { borderColor: '#334155' } } }}
                  />
                </Grid>
              </Grid>

              <Typography variant="subtitle2" color="#94a3b8" mb={2}>Robot Assignment</Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <Paper
                    onClick={() => setRobotId('AUTO_ASSIGN')}
                    sx={{
                      p: 2,
                      border: '1px solid',
                      borderColor: robotId === 'AUTO_ASSIGN' ? '#00E396' : 'rgba(255,255,255,0.1)',
                      bgcolor: robotId === 'AUTO_ASSIGN' ? 'rgba(0, 227, 150, 0.15)' : 'rgba(255,255,255,0.02)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      transition: 'all 0.2s',
                      '&:hover': { translateY: '-2px', borderColor: '#00E396' }
                    }}
                  >
                    <Avatar sx={{ bgcolor: robotId === 'AUTO_ASSIGN' ? '#00E396' : '#475569', color: robotId === 'AUTO_ASSIGN' ? '#000' : '#fff' }}>
                      <SettingsSuggest />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" color="white">Auto Assign</Typography>
                      <Typography variant="caption" color="#94a3b8">Best available</Typography>
                    </Box>
                  </Paper>
                </Grid>
                {robots.map((robot: any) => (
                  <Grid size={{ xs: 12, md: 4 }} key={robot.id}>
                    <Paper
                      onClick={() => setRobotId(robot.id)}
                      sx={{
                        p: 2,
                        border: '1px solid',
                        borderColor: robotId === robot.id ? '#00E396' : 'rgba(255,255,255,0.1)',
                        bgcolor: robotId === robot.id ? 'rgba(0, 227, 150, 0.15)' : 'rgba(255,255,255,0.02)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2,
                        opacity: robot.current_status !== 'Idle' ? 0.6 : 1,
                        transition: 'all 0.2s',
                        '&:hover': { translateY: '-2px', borderColor: '#00E396' }
                      }}
                    >
                      <Avatar sx={{ bgcolor: robotId === robot.id ? '#00E396' : '#475569', color: robotId === robot.id ? '#000' : '#fff' }}>
                        <SmartToy />
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" color="white">{robot.name}</Typography>
                        <Typography variant="caption" color={robot.current_status === 'Idle' ? '#00E396' : '#ef4444'}>
                          {robot.current_status} | {robot.battery_level}%
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* RIGHT PANEL: Steps & Route */}
          <Grid size={{ xs: 12, lg: 4 }}>
            <Paper elevation={0} sx={{
              p: 3,
              background: 'rgba(30, 41, 59, 0.4)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              height: '100%',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
            }}>
              <Typography variant="h6" color="white" fontWeight={600} mb={3} display="flex" alignItems="center" gap={1}>
                <Route sx={{ color: '#00E396', filter: 'drop-shadow(0 0 5px rgba(0,227,150,0.5))' }} /> Route Planner
              </Typography>

              <Box mb={3}>
                {missionType === 'goal' ? (
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94a3b8' }}>Target Waypoint</InputLabel>
                    <Select
                      value={goalWaypointId}
                      label="Target Waypoint"
                      onChange={(e) => setGoalWaypointId(e.target.value as string)}
                      sx={{ color: 'white', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}
                    >
                      {waypoints?.map((wp: any) => (
                        <MenuItem key={wp.id} value={wp.id} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span>{wp.id}</span>
                          <Typography variant="caption" color="text.secondary">({wp.x.toFixed(1)}, {wp.y.toFixed(1)})</Typography>
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                ) : (
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ color: '#94a3b8' }}>Patrol Sequence</InputLabel>
                    <Select
                      multiple
                      value={patrolWaypointIds}
                      label="Patrol Sequence"
                      onChange={(e) => setPatrolWaypointIds(typeof e.target.value === 'string' ? e.target.value.split(',') : e.target.value as string[])}
                      renderValue={(selected) => (selected as string[]).join(' → ')}
                      sx={{ color: 'white', '.MuiOutlinedInput-notchedOutline': { borderColor: '#334155' } }}
                    >
                      {waypoints?.map((wp: any) => (
                        <MenuItem key={wp.id} value={wp.id}>
                          {wp.id}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                )}
              </Box>

              <Divider sx={{ borderColor: '#334155', mb: 3 }} />

              <Box>
                <Typography variant="subtitle2" color="#94a3b8" mb={2}>Execution Timeline</Typography>

                {routeWaypoints.length > 0 ? (
                  <Box>
                    {currentWaypointIds.map((id, index) => {
                      const wp = waypointById.get(id);
                      if (!wp) return null;
                      return (
                        <Box key={`${id}-${index}`} sx={{ display: 'flex', mb: 2, position: 'relative' }}>
                          {/* Line connector */}
                          {index < currentWaypointIds.length - 1 && (
                            <Box sx={{ position: 'absolute', left: 16, top: 32, bottom: -20, width: 2, bgcolor: '#334155' }} />
                          )}

                          <Avatar sx={{ width: 32, height: 32, bgcolor: '#3b82f6', fontSize: '0.8rem', mr: 2 }}>{index + 1}</Avatar>

                          <Paper sx={{ flex: 1, p: 2, bgcolor: alpha('#0f172a', 0.5), border: '1px solid #334155' }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                              <Typography variant="body2" color="white" fontWeight={600}>Go to {id}</Typography>
                              <Chip size="small" label="Move" color="primary" sx={{ height: 20, bgcolor: 'rgba(59, 130, 246, 0.2)', color: '#3b82f6' }} />
                            </Box>
                            <Typography variant="caption" color="#64748b">
                              Coordinates: {wp.x.toFixed(1)}, {wp.y.toFixed(1)}
                            </Typography>
                          </Paper>
                        </Box>
                      );
                    })}

                    <Box sx={{ mt: 3, p: 2, bgcolor: alpha('#10b981', 0.1), borderRadius: 2, border: '1px dashed #10b981' }}>
                      <Box display="flex" justifyContent="space-between" mb={1}>
                        <Typography variant="caption" color="#10b981">Estimated Distance</Typography>
                        <Typography variant="caption" color="white" fontWeight={700}>{routeLengthMeters.toFixed(1)}m</Typography>
                      </Box>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="caption" color="#10b981">Est. Time</Typography>
                        <Typography variant="caption" color="white" fontWeight={700}>~{estimatedDuration} min</Typography>
                      </Box>
                    </Box>
                  </Box>
                ) : (
                  <Box textAlign="center" py={4} color="#64748b">
                    <AddLocationAlt sx={{ fontSize: 40, mb: 1, opacity: 0.5 }} />
                    <Typography variant="body2">No waypoints selected.</Typography>
                    <Typography variant="caption">Select points from the dropdown or click on the Map View.</Typography>
                  </Box>
                )}
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
