import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  IconButton,
  TextField,
  Switch,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  CircularProgress,
  Tooltip,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListSubheader,
  useTheme,
  alpha,
  LinearProgress,
  Chip,
  Grid,
  Avatar
} from '@mui/material';
import {
  Search as SearchIcon,
  SmartToy as RobotIcon,
  Place as WaypointIcon,
  Bolt as ChargingIcon,
  Layers as LayersIcon,
  Map as MapIcon,
  Architecture as ZoneIcon,
  Close as CloseIcon,
  AddCircleOutline as AddRobotIcon,
  Timeline as PathIcon,
  NotInterested as WallIcon,
  Whatshot as HeatmapIcon,
  Edit as EditIcon,
  EvStation as StationIcon,
  BatteryChargingFull,
  Speed,
  Navigation,
  PlayArrow,
  StopCircle,
  GpsFixed
} from '@mui/icons-material';
import { missionApi } from '../api/missionApi';
import { robotApi } from '../api/robotApi';
import { useRobots } from '../hooks/useRobots';
import { useWaypoints, useZones, useMapLayouts } from '../hooks/useMapData';
import { useCustomWaypoints } from '../contexts/WaypointContext';
import { useRobotContext } from '../contexts/RobotContext';

export const MapView: React.FC = () => {
  const theme = useTheme();
  const { data: robotsData, isLoading: robotsLoading } = useRobots();
  const { data: waypoints, isLoading: waypointsLoading } = useWaypoints();
  const { data: zones, isLoading: zonesLoading } = useZones();
  const [selectedRobot, setSelectedRobot] = useState<any>(null);
  const { data: mapLayouts, isLoading: layoutsLoading } = useMapLayouts();

  // Fleet Logic
  const { customRobots, addRobot } = useRobotContext();
  const [isAddingRobotMode, setIsAddingRobotMode] = useState(false);
  const [newRobotDialog, setNewRobotDialog] = useState<{ open: boolean; x: number; y: number }>({ open: false, x: 0, y: 0 });
  const [newRobotName, setNewRobotName] = useState('');

  // Station Logic
  const [customStations, setCustomStations] = useState<any[]>([]);
  const [isAddingStationMode, setIsAddingStationMode] = useState(false);

  // UI States
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(true);
  const [showPaths, setShowPaths] = useState(true);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [showVirtualWalls, setShowVirtualWalls] = useState(true);

  // Display Settings
  const [showLabels, setShowLabels] = useState(true);
  const [showBatteryLevel, setShowBatteryLevel] = useState(true);
  const [showWaypointIds, setShowWaypointIds] = useState(false);

  const [hiddenZoneIds, setHiddenZoneIds] = useState<string[]>([]);

  // Custom Waypoints from Context
  const { customWaypoints, addWaypoint, clearWaypoints } = useCustomWaypoints();
  const [isAddingWaypoint, setIsAddingWaypoint] = useState(false);

  const handleZoneToggle = (zoneId: string) => {
    setHiddenZoneIds((prev) =>
      prev.includes(zoneId) ? prev.filter((id) => id !== zoneId) : [...prev, zoneId]
    );
  };

  const robots = [...(robotsData?.robots || []), ...customRobots];
  const activeLayout = mapLayouts && mapLayouts.length > 0 ? mapLayouts[0] : null;
  const waypointById = new Map<string, any>();
  const allWaypoints = [...(waypoints || []), ...customWaypoints];
  allWaypoints.forEach((wp: any) => waypointById.set(wp.id, wp));

  // If a robot is selected, make sure we have the latest data for it
  const currentSelectedRobot = robots.find(r => r.id === selectedRobot?.id) || selectedRobot;

  const mapWidthMeters = 50;
  const mapHeightMeters = 40;
  const mapPaddingPercent = 5;
  const projectX = (x: number) =>
    mapPaddingPercent + (x / mapWidthMeters) * (100 - 2 * mapPaddingPercent);
  const projectY = (y: number) =>
    mapPaddingPercent + (y / mapHeightMeters) * (100 - 2 * mapPaddingPercent);

  const getZoneLayoutStyle = (zoneType: string) => {
    switch (zoneType) {
      case 'Storage': return { left: '5%', top: '5%', width: '55%', height: '60%' };
      case 'LoadingDock': return { left: '5%', top: '70%', width: '55%', height: '25%' };
      case 'Restricted': return { left: '65%', top: '5%', width: '30%', height: '35%' };
      case 'Charging': return { left: '65%', top: '45%', width: '25%', height: '25%' };
      default: return { left: '10%', top: '10%', width: '30%', height: '30%' };
    }
  };

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickY = event.clientY - rect.top;

    const mapX = ((clickX / rect.width) * 100 - mapPaddingPercent) / (100 - 2 * mapPaddingPercent) * mapWidthMeters;
    const mapY = ((clickY / rect.height) * 100 - mapPaddingPercent) / (100 - 2 * mapPaddingPercent) * mapHeightMeters;

    const finalX = Math.max(0, Math.min(mapWidthMeters, mapX));
    const finalY = Math.max(0, Math.min(mapHeightMeters, mapY));

    if (isAddingWaypoint) {
      addWaypoint({ id: `WP_CUSTOM_${Date.now()}`, x: finalX, y: finalY });
    } else if (isAddingRobotMode) {
      setNewRobotDialog({ open: true, x: finalX, y: finalY });
      setNewRobotName(`AMR-${Math.floor(Math.random() * 900) + 100}`);
    } else if (isAddingStationMode) {
      setCustomStations(prev => [...prev, { id: `STATION_${Date.now()}`, x: finalX, y: finalY }]);
      setIsAddingStationMode(false);
    } else {
      setSelectedRobot(null);
    }
  };

  const handleCreateRobot = () => {
    if (!newRobotName) return;
    const startWaypointId = `WP_ROBOT_START_${Date.now()}`;
    addWaypoint({ id: startWaypointId, x: newRobotDialog.x, y: newRobotDialog.y });
    addRobot({
      id: `ROBOT_CUSTOM_${Date.now()}`,
      name: newRobotName,
      current_status: 'Idle' as any,
      battery_level: 100,
      current_position_id: startWaypointId,
      current_mission_id: null
    });
    setNewRobotDialog({ open: false, x: 0, y: 0 });
    setIsAddingRobotMode(false);
  };

  const handleEmergencyStop = async () => {
    if (!currentSelectedRobot) return;
    try {
      if (currentSelectedRobot.current_mission_id) {
        await missionApi.cancelMission(currentSelectedRobot.current_mission_id);
      }
      await robotApi.updateRobot(currentSelectedRobot.id, { current_status: 'Error' as any });
      // In a real app, we'd also trigger a hardware stop here
    } catch (error) {
      console.error('Failed to e-stop:', error);
    }
  };

  const handleDockToBase = async () => {
    if (!currentSelectedRobot) return;
    try {
      // Find a charging station waypoint
      const chargingWP = allWaypoints.find((wp: any) => {
        const zone = zones?.find(z => z.id === wp.zone_id);
        return zone?.type === 'Charging';
      });

      if (chargingWP) {
        await missionApi.sendGoal({
          robot_id: currentSelectedRobot.id,
          target_waypoint_id: chargingWP.id,
        });
        await robotApi.updateRobot(currentSelectedRobot.id, { current_status: 'Active' as any });
      } else {
        alert('No charging station found on the map!');
      }
    } catch (error) {
      console.error('Failed to dock:', error);
    }
  };

  const handleStartMission = async () => {
    if (!currentSelectedRobot) return;
    try {
      if (currentSelectedRobot.current_mission_id) {
        await missionApi.startMission(currentSelectedRobot.current_mission_id);
      } else {
        alert('No mission assigned to this unit. Use Task Definition to assign one.');
      }
    } catch (error) {
      console.error('Failed to start mission:', error);
    }
  };

  if (robotsLoading || waypointsLoading || zonesLoading || layoutsLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" height="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <CircularProgress sx={{ color: '#00E396' }} />
        <Typography ml={2} color="#fff">Loading map data...</Typography>
      </Box>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return '#00E5FF';
      case 'Idle': return '#94a3b8';
      case 'Charging': return '#00E396';
      case 'Error': return '#FF4560';
      default: return '#94a3b8';
    }
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh', background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)', overflow: 'hidden' }}>

      {/* Main Map Area */}
      <Box sx={{ flexGrow: 1, position: 'relative', display: 'flex', flexDirection: 'column' }}>

        {/* Top Floating Header */}
        <Box sx={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          zIndex: 100, p: 2,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          background: 'linear-gradient(180deg, rgba(15, 23, 42, 0.8) 0%, rgba(15, 23, 42, 0) 100%)',
          pointerEvents: 'none'
        }}>
          <Paper
            elevation={3}
            sx={{
              p: '8px 16px', borderRadius: 4, bgcolor: alpha('#1e293b', 0.9), backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', gap: 1.5, pointerEvents: 'auto'
            }}
          >
            <MapIcon sx={{ color: '#00E396' }} />
            <Box>
              <Typography variant="subtitle2" sx={{ color: '#94a3b8', fontSize: '0.75rem', lineHeight: 1 }}>ACTIVE LAYOUT</Typography>
              <Typography variant="body1" sx={{ color: '#fff', fontWeight: 600, lineHeight: 1.2 }}>{activeLayout ? activeLayout.name : 'V01 - Warehouse Main'}</Typography>
            </Box>
          </Paper>

          <Box sx={{ display: 'flex', gap: 2, pointerEvents: 'auto' }}>
            <Paper
              elevation={3}
              sx={{
                p: '4px 12px', borderRadius: 4, bgcolor: alpha('#1e293b', 0.9), backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center',
              }}
            >
              <SearchIcon sx={{ color: '#94a3b8', mr: 1 }} />
              <TextField variant="standard" placeholder="Search robot or zone..." InputProps={{ disableUnderline: true, sx: { color: '#fff', fontSize: '0.9rem', width: 200 } }} />
            </Paper>

            <IconButton onClick={() => setIsRightPanelOpen(true)} sx={{ bgcolor: '#00E5FF', color: '#000', fontWeight: 700, boxShadow: '0 0 20px rgba(0, 229, 255, 0.4)', '&:hover': { bgcolor: '#00d4e6' } }}>
              <LayersIcon />
            </IconButton>
          </Box>
        </Box>

        {/* Map Canvas */}
        <Box sx={{
          flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center',
          background: 'radial-gradient(circle at center, #0a192f 0%, #050b14 100%)',
          backgroundImage: 'radial-gradient(rgba(0, 227, 150, 0.03) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}>
          <Box
            onClick={handleMapClick}
            sx={{
              position: 'relative', width: '85%', height: '85%',
              bgcolor: 'rgba(15, 23, 42, 0.8)', // Deep dark glass
              borderRadius: 8,
              boxShadow: '0 0 80px rgba(0, 227, 150, 0.1), inset 0 0 40px rgba(0, 0, 0, 0.5)',
              overflow: 'hidden',
              border: '1px solid rgba(0, 227, 150, 0.2)',
              backdropFilter: 'blur(10px)',
              cursor: (isAddingWaypoint || isAddingRobotMode || isAddingStationMode) ? 'crosshair' : 'default'
            }}
          >
            {/* Grid Overlay */}
            <Box sx={{
              position: 'absolute', inset: 0, pointerEvents: 'none',
              backgroundImage: `linear-gradient(rgba(0, 227, 150, 0.05) 1px, transparent 1px), 
                                linear-gradient(90deg, rgba(0, 227, 150, 0.05) 1px, transparent 1px)`,
              backgroundSize: '40px 40px',
            }} />

            {/* Heatmap Layer */}
            {showHeatmap && (
              <Box sx={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 30% 40%, rgba(0, 229, 255, 0.15) 0%, transparent 50%), radial-gradient(circle at 70% 60%, rgba(0, 227, 150, 0.1) 0%, transparent 40%)', zIndex: 5, animation: 'pulse 4s infinite' }} />
            )}

            {/* Zones Layer */}
            {zones?.map((zone) => {
              if (hiddenZoneIds.includes(zone.id)) return null;
              const themeColors: Record<string, string> = {
                Storage: '#00E5FF',
                LoadingDock: '#FEB019',
                Restricted: '#FF4560',
                Charging: '#00E396'
              };
              const color = themeColors[zone.type] || '#fff';
              return (
                <Box key={zone.id} sx={{
                  position: 'absolute', ...getZoneLayoutStyle(zone.type),
                  bgcolor: alpha(color, 0.08),
                  border: `1px solid ${alpha(color, 0.3)}`,
                  borderRadius: 4,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: `inset 0 0 20px ${alpha(color, 0.05)}`
                }}>
                  <Box sx={{
                    display: 'flex', alignItems: 'center', gap: 1,
                    bgcolor: alpha(color, 0.9), px: 1.5, py: 0.8, borderRadius: 2,
                    boxShadow: `0 0 20px ${alpha(color, 0.4)}`,
                    transform: 'translateY(-50%)'
                  }}>
                    <ZoneIcon sx={{ fontSize: 16, color: '#000' }} />
                    <Typography sx={{ fontSize: 12, fontWeight: 800, color: '#000', letterSpacing: 0.5 }}>{zone.name.toUpperCase()}</Typography>
                  </Box>
                </Box>
              );
            })}

            {/* Waypoints */}
            {allWaypoints.map((wp) => (
              <Box
                key={wp.id}
                sx={{ position: 'absolute', left: `${projectX(wp.x)}%`, top: `${projectY(wp.y)}%`, transform: 'translate(-50%, -50%)', zIndex: 10 }}
              >
                <Box sx={{
                  width: 6, height: 6, borderRadius: '50%',
                  bgcolor: '#94a3b8', border: '1px solid rgba(255,255,255,0.3)',
                  boxShadow: '0 0 10px rgba(148, 163, 184, 0.3)'
                }} />
                {showWaypointIds && (
                  <Typography sx={{
                    position: 'absolute', top: 12, left: 12, fontSize: 8,
                    color: '#94a3b8', whiteSpace: 'nowrap', fontWeight: 600
                  }}>{wp.id}</Typography>
                )}
              </Box>
            ))}

            {/* Docking Stations */}
            {customStations.map((st) => (
              <Box key={st.id} sx={{ position: 'absolute', left: `${projectX(st.x)}%`, top: `${projectY(st.y)}%`, transform: 'translate(-50%, -50%)', zIndex: 12 }}>
                <Box sx={{
                  width: 32, height: 40, bgcolor: '#1e293b',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: '4px',
                  border: '2px solid #00E396',
                  boxShadow: '0 0 15px rgba(0,227,150,0.4)',
                  position: 'relative',
                  '&::before': { // Base plate
                    content: '""', position: 'absolute', bottom: -4, width: '120%', height: 4, bgcolor: '#00E396', borderRadius: 1
                  }
                }}>
                  <StationIcon sx={{ color: '#00E396', fontSize: 24 }} />
                </Box>
              </Box>
            ))}

            {/* Default Station */}
            <Box sx={{ position: 'absolute', right: '12%', bottom: '15%', transform: 'translate(-50%, -50%)', zIndex: 12 }}>
              <Box sx={{
                width: 32, height: 40, bgcolor: '#1e293b',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '4px',
                border: '2px solid #00E396',
                boxShadow: '0 0 15px rgba(0,227,150,0.3)',
                position: 'relative',
                '&::before': {
                  content: '""', position: 'absolute', bottom: -4, width: '120%', height: 4, bgcolor: '#00E396', borderRadius: 1
                }
              }}>
                <StationIcon sx={{ color: '#00E396', fontSize: 24 }} />
              </Box>
              <Typography sx={{ position: 'absolute', top: '110%', left: '50%', transform: 'translateX(-50%)', color: '#00E396', fontSize: 9, fontWeight: 900, whiteSpace: 'nowrap', letterSpacing: 1 }}>DOCK-01</Typography>
            </Box>

            {/* Virtual Walls */}
            {showVirtualWalls && (
              <Box sx={{
                position: 'absolute', left: '62%', top: '35%', width: 2, height: '25%',
                background: 'linear-gradient(to bottom, transparent, #FF4560, transparent)',
                boxShadow: '0 0 15px #FF4560', zIndex: 8
              }} />
            )}

            {/* Robots */}
            {robots.map((robot) => {
              const waypointId = robot.current_position_id;
              if (!waypointId) return null;
              const waypoint = waypointById.get(waypointId);
              if (!waypoint) return null;
              const isSelected = currentSelectedRobot?.id === robot.id;
              const isActive = robot.current_status === 'Active';
              const statusColor = getStatusColor(robot.current_status);

              return (
                <Tooltip key={robot.id} title={`${robot.name} | ${robot.current_status}`} arrow>
                  <Box
                    onClick={(e) => { e.stopPropagation(); setSelectedRobot(robot); }}
                    sx={{
                      position: 'absolute', left: `${projectX(waypoint.x)}%`, top: `${projectY(waypoint.y)}%`,
                      transform: 'translate(-50%, -50%)', zIndex: 100, cursor: 'pointer', transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
                      ...(isSelected && { transform: 'translate(-50%, -50%) scale(1.15)' })
                    }}
                  >
                    {/* Active Path Glow */}
                    {showPaths && isActive && (
                      <Box sx={{
                        position: 'absolute', bottom: '50%', left: '50%', width: 80, height: 2,
                        background: `linear-gradient(90deg, ${alpha(statusColor, 0.6)}, transparent)`,
                        transform: 'rotate(-25deg)', transformOrigin: 'left',
                        filter: `blur(1px) drop-shadow(0 0 5px ${statusColor})`
                      }} />
                    )}

                    <Box
                      sx={{
                        position: 'relative', width: 52, height: 52,
                        bgcolor: alpha(statusColor, 0.1),
                        borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        boxShadow: isSelected ? `0 0 50px ${alpha(statusColor, 0.4)}, inset 0 0 15px ${alpha(statusColor, 0.2)}` : `0 10px 20px rgba(0,0,0,0.4)`,
                        border: `2.5px solid ${statusColor}`,
                        backdropFilter: 'blur(4px)',
                        zIndex: isSelected ? 101 : 100
                      }}
                    >
                      <RobotIcon sx={{ color: statusColor, fontSize: 32 }} />

                      {showBatteryLevel && (
                        <Box sx={{
                          position: 'absolute', bottom: -8, right: -8,
                          bgcolor: robot.battery_level > 20 ? '#00E396' : '#FF4560',
                          color: '#000', fontSize: '10px', fontWeight: 900,
                          px: 0.8, py: 0.2, borderRadius: 1.5, border: '2px solid #0f172a'
                        }}>
                          {Math.round(robot.battery_level)}%
                        </Box>
                      )}
                    </Box>
                    {showLabels && (
                      <Typography sx={{
                        position: 'absolute', top: '120%', left: '50%', transform: 'translateX(-50%)',
                        color: isSelected ? statusColor : '#fff', fontWeight: 800, fontSize: '11px',
                        whiteSpace: 'nowrap', textShadow: '0 2px 4px rgba(0,0,0,0.8)',
                        letterSpacing: 0.5,
                        pointerEvents: 'none'
                      }}>{robot.name.toUpperCase()}</Typography>
                    )}
                  </Box>
                </Tooltip>
              );
            })}
          </Box>
        </Box>
      </Box>

      {/* Right Sidebar */}
      {isRightPanelOpen && (
        <Paper elevation={0} sx={{
          width: 360, background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(20px)',
          borderLeft: '1px solid rgba(0, 227, 150, 0.15)', display: 'flex', flexDirection: 'column', zIndex: 200
        }} square>
          <Box sx={{ p: 2.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255, 255, 255, 0.05)' }}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <LayersIcon sx={{ color: '#00E396', filter: 'drop-shadow(0 0 8px rgba(0, 227, 150, 0.5))' }} />
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 800, letterSpacing: 1.5, fontSize: '0.9rem' }}>{currentSelectedRobot ? 'ROBOT DETAILS' : 'COMMAND CENTER'}</Typography>
            </Box>
            <IconButton size="small" onClick={() => setIsRightPanelOpen(false)} sx={{ color: '#64748b', '&:hover': { color: '#fff' } }}><CloseIcon /></IconButton>
          </Box>

          <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2.5 }}>

            {/* Context-Aware Robot Details */}
            {currentSelectedRobot ? (
              <Box>
                <Paper sx={{ p: 2.5, bgcolor: 'rgba(255,255,255,0.03)', borderRadius: 4, mb: 3, border: `1px solid ${alpha(getStatusColor(currentSelectedRobot.current_status), 0.3)}` }}>
                  <Box display="flex" alignItems="center" gap={2} mb={2}>
                    <Avatar sx={{ width: 50, height: 50, bgcolor: alpha(getStatusColor(currentSelectedRobot.current_status), 0.2), border: `2px solid ${getStatusColor(currentSelectedRobot.current_status)}` }}>
                      <RobotIcon sx={{ color: getStatusColor(currentSelectedRobot.current_status) }} />
                    </Avatar>
                    <Box>
                      <Typography variant="h6" color="white" fontWeight={800}>{currentSelectedRobot.name}</Typography>
                      <Chip label={currentSelectedRobot.current_status} size="small" sx={{ height: 20, bgcolor: alpha(getStatusColor(currentSelectedRobot.current_status), 0.2), color: getStatusColor(currentSelectedRobot.current_status), fontWeight: 700, fontSize: '0.6rem' }} />
                    </Box>
                  </Box>

                  <Box mb={3}>
                    <Box display="flex" justifyContent="space-between" mb={1}>
                      <Typography variant="caption" color="#94a3b8">Battery Energy</Typography>
                      <Typography variant="caption" color="white" fontWeight={700}>{Math.round(currentSelectedRobot.battery_level)}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={currentSelectedRobot.battery_level} sx={{ height: 6, borderRadius: 3, bgcolor: 'rgba(255,255,255,0.05)', '& .MuiLinearProgress-bar': { bgcolor: currentSelectedRobot.battery_level > 20 ? '#00E396' : '#FF4560' } }} />
                  </Box>

                  <Grid container spacing={2}>
                    <Grid size={{ xs: 6 }}>
                      <Box sx={{ p: 1.5, bgcolor: 'rgba(0,0,0,0.2)', borderRadius: 2 }}>
                        <Typography variant="caption" color="#64748b" display="flex" alignItems="center" gap={0.5}><Speed sx={{ fontSize: 12 }} /> Velocity</Typography>
                        <Typography variant="body1" color="white" fontWeight={700}>1.2 m/s</Typography>
                      </Box>
                    </Grid>
                    <Grid size={{ xs: 6 }}>
                      <Box sx={{ p: 1.5, bgcolor: 'rgba(0,0,0,0.2)', borderRadius: 2 }}>
                        <Typography variant="caption" color="#64748b" display="flex" alignItems="center" gap={0.5}><GpsFixed sx={{ fontSize: 12 }} /> Position</Typography>
                        <Typography variant="body1" color="white" fontWeight={700}>X: 24.5</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Paper>

                <Typography variant="subtitle2" color="#94a3b8" fontWeight={800} mb={2} sx={{ letterSpacing: 1 }}>QUICK ACTIONS</Typography>
                <Box display="flex" flexDirection="column" gap={1.5} mb={4}>
                  <Button fullWidth variant="contained" startIcon={<PlayArrow />} onClick={handleStartMission} sx={{ bgcolor: '#00E396', color: '#000', fontWeight: 800, py: 1.2, borderRadius: 2 }}>START MISSION</Button>
                  <Button fullWidth variant="outlined" startIcon={<ChargingIcon />} onClick={handleDockToBase} sx={{ borderColor: '#FEB019', color: '#FEB019', fontWeight: 800, py: 1.2, borderRadius: 2 }}>DOCK TO BASE</Button>
                  <Button fullWidth variant="outlined" startIcon={<StopCircle />} onClick={handleEmergencyStop} sx={{ borderColor: '#FF4560', color: '#FF4560', fontWeight: 800, py: 1.2, borderRadius: 2 }}>EMERGENCY STOP</Button>
                  <Button fullWidth variant="text" onClick={() => setSelectedRobot(null)} sx={{ color: '#64748b', fontSize: '0.75rem', fontWeight: 800 }}>DESELECT UNIT</Button>
                </Box>
              </Box>
            ) : (
              <>
                <Box sx={{ p: 2, bgcolor: alpha('#775DD0', 0.1), borderRadius: 3, border: '1px solid rgba(119, 93, 208, 0.3)', mb: 3 }}>
                  <Typography variant="subtitle2" color="#775DD0" fontWeight={800} mb={2}>FLEET EDITOR</Typography>
                  <Box display="flex" flexDirection="column" gap={1.5}>
                    <Button fullWidth variant={isAddingWaypoint ? 'contained' : 'outlined'} size="small" startIcon={<WaypointIcon />} onClick={() => setIsAddingWaypoint(!isAddingWaypoint)} sx={{ borderRadius: 2, fontWeight: 700, borderColor: '#00E396', color: isAddingWaypoint ? '#000' : '#00E396', bgcolor: isAddingWaypoint ? '#00E396' : 'transparent' }}>Waypoint Mode</Button>
                    <Button fullWidth variant={isAddingRobotMode ? 'contained' : 'outlined'} size="small" startIcon={<AddRobotIcon />} onClick={() => setIsAddingRobotMode(!isAddingRobotMode)} sx={{ borderRadius: 2, fontWeight: 700, borderColor: '#00E5FF', color: isAddingRobotMode ? '#000' : '#00E5FF', bgcolor: isAddingRobotMode ? '#00E5FF' : 'transparent' }}>Add Robot</Button>
                    <Button fullWidth variant={isAddingStationMode ? 'contained' : 'outlined'} size="small" startIcon={<StationIcon />} onClick={() => setIsAddingStationMode(!isAddingStationMode)} sx={{ borderRadius: 2, fontWeight: 700, borderColor: '#FEB019', color: isAddingStationMode ? '#000' : '#FEB019', bgcolor: isAddingStationMode ? '#FEB019' : 'transparent' }}>Station Mode</Button>
                  </Box>
                </Box>

                <ListSubheader sx={{ bgcolor: 'transparent', color: '#94a3b8', fontWeight: 800, fontSize: '0.7rem' }}>VISUALIZATION LAYER</ListSubheader>
                {[
                  { label: 'Real-time Paths', icon: <PathIcon />, state: showPaths, setter: setShowPaths },
                  { label: 'Intensity Heatmap', icon: <HeatmapIcon />, state: showHeatmap, setter: setShowHeatmap },
                  { label: 'Virtual Barrier', icon: <WallIcon />, state: showVirtualWalls, setter: setShowVirtualWalls },
                ].map((item) => (
                  <ListItem key={item.label} sx={{ py: 0.5 }}>
                    <ListItemIcon sx={{ color: item.state ? '#00E396' : '#64748b', minWidth: 40 }}>{item.icon}</ListItemIcon>
                    <ListItemText primary={item.label} primaryTypographyProps={{ color: '#e2e8f0', fontSize: '0.85rem', fontWeight: 500 }} />
                    <Switch checked={item.state} size="small" onChange={(e) => item.setter(e.target.checked)} />
                  </ListItem>
                ))}

                <Divider sx={{ my: 2, borderColor: 'rgba(255,255,255,0.05)' }} />

                <ListSubheader sx={{ bgcolor: 'transparent', color: '#94a3b8', fontWeight: 800, fontSize: '0.7rem' }}>DISPLAY PREFERENCES</ListSubheader>
                {[
                  { label: 'Unit Labels', state: showLabels, setter: setShowLabels },
                  { label: 'Battery Status', state: showBatteryLevel, setter: setShowBatteryLevel },
                  { label: 'Waypoint IDs', state: showWaypointIds, setter: setShowWaypointIds },
                ].map((item) => (
                  <ListItem key={item.label} sx={{ py: 0.5 }}>
                    <ListItemText primary={item.label} primaryTypographyProps={{ color: '#e2e8f0', fontSize: '0.85rem' }} />
                    <Switch checked={item.state} size="small" onChange={(e) => item.setter(e.target.checked)} />
                  </ListItem>
                ))}
              </>
            )}
          </Box>
        </Paper>
      )}

      {/* New Robot Dialog */}
      <Dialog open={newRobotDialog.open} onClose={() => setNewRobotDialog({ ...newRobotDialog, open: false })} PaperProps={{ sx: { bgcolor: '#0f172a', color: '#fff', borderRadius: 4, border: '1px solid rgba(0, 227, 150, 0.3)' } }}>
        <DialogTitle sx={{ fontWeight: 800 }}>Deploy New Autonomous Unit</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth label="Unit Designation" variant="outlined" value={newRobotName} onChange={(e) => setNewRobotName(e.target.value)} sx={{ mt: 2, '& .MuiOutlinedInput-root': { color: '#fff', '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' } } }} />
        </DialogContent>
        <DialogActions sx={{ p: 3 }}>
          <Button onClick={() => setNewRobotDialog({ ...newRobotDialog, open: false })} sx={{ color: '#94a3b8' }}>Abort</Button>
          <Button onClick={handleCreateRobot} variant="contained" sx={{ bgcolor: '#00E396', color: '#000', fontWeight: 800 }}>Confirm Deployment</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};
