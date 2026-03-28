import React, { useState, useRef, useEffect } from 'react';
import {
    Box,
    Paper,
    Typography,
    IconButton,
    Button,
    ButtonGroup,
    Tooltip,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Chip,
    alpha,
    Divider,
    Stack,
    ToggleButton,
    ToggleButtonGroup,
    List,
    ListItem,
    ListItemText,
    ListItemButton,
    ListItemIcon
} from '@mui/material';
import {
    Edit,
    Save,
    Close,
    Delete,
    CropSquare,
    PanTool,
    GridOn,
    ZoomIn,
    ZoomOut,
    ContentCopy,
    Add,
    Map as MapIcon,
    FolderOpen,
    Check
} from '@mui/icons-material';
import { useZones, useMapLayouts } from '../hooks/useMapData';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';

interface Zone {
    id: string;
    name: string;
    type: string;
    x: number;
    y: number;
    width: number;
    height: number;
    max_allowed_speed?: number;
    restricted?: boolean;
    map_layout_id: string;
}

interface MapEditorProps {
    isOpen: boolean;
    onClose: () => void;
    activeMapLayoutId?: string; // Current map being viewed in MapView
}

export const MapEditor: React.FC<MapEditorProps> = ({ isOpen, onClose, activeMapLayoutId }) => {
    const queryClient = useQueryClient();
    const { data: zones } = useZones();
    const { data: mapLayouts } = useMapLayouts();
    const canvasRef = useRef<HTMLDivElement>(null);

    // Editor States
    const [editorMode, setEditorMode] = useState<'select' | 'draw'>('select');
    const [selectedZone, setSelectedZone] = useState<Zone | null>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawStart, setDrawStart] = useState<{ x: number; y: number } | null>(null);
    const [drawCurrent, setDrawCurrent] = useState<{ x: number; y: number } | null>(null);
    const [showGrid, setShowGrid] = useState(true);
    const [gridSnap, setGridSnap] = useState(true);
    const [zoom, setZoom] = useState(1);
    const [currentMapId, setCurrentMapId] = useState(activeMapLayoutId || 'map-main'); // Default to warehouse map
    const [showMapSelector, setShowMapSelector] = useState(false);
    const [newMapName, setNewMapName] = useState('');

    const [newZone, setNewZone] = useState<Partial<Zone>>({
        type: 'Storage',
        name: 'New Zone',
        max_allowed_speed: 2.0,
        restricted: false,
        map_layout_id: currentMapId
    });

    // Map dimensions
    const mapWidth = 50;
    const mapHeight = 40;
    const mapPaddingPercent = 5;
    const gridSize = 2.5;

    const projectX = (x: number) =>
        mapPaddingPercent + (x / mapWidth) * (100 - 2 * mapPaddingPercent);
    const projectY = (y: number) =>
        mapPaddingPercent + (y / mapHeight) * (100 - 2 * mapPaddingPercent);

    const unprojectX = (percentX: number) =>
        ((percentX - mapPaddingPercent) / (100 - 2 * mapPaddingPercent)) * mapWidth;
    const unprojectY = (percentY: number) =>
        ((percentY - mapPaddingPercent) / (100 - 2 * mapPaddingPercent)) * mapHeight;

    const snapToGrid = (value: number) => {
        if (!gridSnap) return value;
        return Math.round(value / gridSize) * gridSize;
    };

    // Mutations
    const createZoneMutation = useMutation({
        mutationFn: async (zoneData: Partial<Zone>) => {
            const response = await apiClient.post('/maps/zones', {
                id: `zone-${Date.now()}`,
                map_layout_id: currentMapId,
                ...zoneData
            });
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['zones'] });
        }
    });

    const updateZoneMutation = useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<Zone> }) => {
            const response = await apiClient.patch(`/maps/zones/${id}`, data);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['zones'] });
        }
    });

    const deleteZoneMutation = useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/maps/zones/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['zones'] });
            setSelectedZone(null);
        }
    });

    const createMapMutation = useMutation({
        mutationFn: async (name: string) => {
            const response = await apiClient.post('/maps/layouts', {
                id: `map-${Date.now()}`,
                name,
                width: mapWidth,
                height: mapHeight
            });
            return response.data;
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['mapLayouts'] });
            setCurrentMapId(data.id);
            setShowMapSelector(false);
            setNewMapName('');
        }
    });

    const handleMapMouseDown = (event: React.MouseEvent<HTMLDivElement>) => {
        if (editorMode !== 'draw') return;

        // Prevent if clicking on a zone
        const target = event.target as HTMLElement;
        if (target.closest('[data-zone-id]')) return;

        const rect = event.currentTarget.getBoundingClientRect();
        const clickX = ((event.clientX - rect.left) / rect.width) * 100;
        const clickY = ((event.clientY - rect.top) / rect.height) * 100;

        const x = snapToGrid(unprojectX(clickX));
        const y = snapToGrid(unprojectY(clickY));

        setIsDrawing(true);
        setDrawStart({ x, y });
        setDrawCurrent({ x, y });
    };

    const handleMapMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!isDrawing || !drawStart || editorMode !== 'draw') return;

        const rect = event.currentTarget.getBoundingClientRect();
        const moveX = ((event.clientX - rect.left) / rect.width) * 100;
        const moveY = ((event.clientY - rect.top) / rect.height) * 100;

        const x = snapToGrid(unprojectX(moveX));
        const y = snapToGrid(unprojectY(moveY));

        setDrawCurrent({ x, y });
    };

    const handleMapMouseUp = (event: React.MouseEvent<HTMLDivElement>) => {
        if (!isDrawing || !drawStart || editorMode !== 'draw') return;

        const rect = event.currentTarget.getBoundingClientRect();
        const upX = ((event.clientX - rect.left) / rect.width) * 100;
        const upY = ((event.clientY - rect.top) / rect.height) * 100;

        const x = snapToGrid(unprojectX(upX));
        const y = snapToGrid(unprojectY(upY));

        const width = Math.abs(x - drawStart.x);
        const height = Math.abs(y - drawStart.y);
        const finalX = Math.min(x, drawStart.x);
        const finalY = Math.min(y, drawStart.y);

        if (width > 1 && height > 1) {
            createZoneMutation.mutate({
                ...newZone,
                x: finalX,
                y: finalY,
                width,
                height,
                map_layout_id: currentMapId
            });
        }

        setIsDrawing(false);
        setDrawStart(null);
        setDrawCurrent(null);
    };

    const handleZoneClick = (zone: Zone, event: React.MouseEvent) => {
        event.stopPropagation();
        if (editorMode === 'select') {
            setSelectedZone(zone);
        }
    };

    const handleDeleteZone = () => {
        if (selectedZone) {
            deleteZoneMutation.mutate(selectedZone.id);
        }
    };

    const handleDuplicateZone = () => {
        if (selectedZone) {
            createZoneMutation.mutate({
                ...selectedZone,
                id: undefined,
                name: `${selectedZone.name} (Copy)`,
                x: selectedZone.x + 2,
                y: selectedZone.y + 2
            });
        }
    };

    const handleSaveZone = () => {
        if (selectedZone) {
            updateZoneMutation.mutate({
                id: selectedZone.id,
                data: selectedZone
            });
        }
    };

    const handleCreateNewMap = () => {
        if (newMapName.trim()) {
            createMapMutation.mutate(newMapName.trim());
        }
    };

    const getZoneColor = (type: string) => {
        switch (type) {
            case 'Storage': return '#3b82f6';
            case 'LoadingDock': return '#f59e0b';
            case 'Restricted': return '#ef4444';
            case 'Charging': return '#10b981';
            default: return '#94a3b8';
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (!isOpen) return;

            if (e.key === 'Delete' && selectedZone) {
                handleDeleteZone();
            }
            if (e.key === 'Escape') {
                setSelectedZone(null);
                setIsDrawing(false);
                setDrawStart(null);
                setDrawCurrent(null);
            }
            if (e.ctrlKey && e.key === 'd' && selectedZone) {
                e.preventDefault();
                handleDuplicateZone();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, selectedZone]);

    if (!isOpen) return null;

    const drawingPreview = drawStart && drawCurrent ? {
        x: Math.min(drawStart.x, drawCurrent.x),
        y: Math.min(drawStart.y, drawCurrent.y),
        width: Math.abs(drawCurrent.x - drawStart.x),
        height: Math.abs(drawCurrent.y - drawStart.y)
    } : null;

    const currentMapZones = zones?.filter((z: any) => z.map_layout_id === currentMapId) || [];

    return (
        <Dialog
            open={isOpen}
            onClose={onClose}
            maxWidth="xl"
            fullWidth
            PaperProps={{
                sx: {
                    bgcolor: '#0f172a',
                    backgroundImage: 'none',
                    minHeight: '90vh',
                    maxHeight: '90vh'
                }
            }}
        >
            <DialogTitle sx={{ bgcolor: '#1e293b', borderBottom: '1px solid #334155', py: 2 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={2}>
                        <Edit sx={{ color: '#8b5cf6' }} />
                        <Box>
                            <Typography variant="h6" color="white" fontWeight={700}>
                                Map Editor
                            </Typography>
                            <Typography variant="caption" color="#64748b">
                                {mapLayouts?.find((m: any) => m.id === currentMapId)?.name || 'Design your facility layout'}
                            </Typography>
                        </Box>
                    </Box>
                    <Box display="flex" gap={1}>
                        <Tooltip title="Load Map">
                            <IconButton
                                onClick={() => setShowMapSelector(true)}
                                sx={{ color: '#3b82f6', bgcolor: alpha('#3b82f6', 0.1) }}
                            >
                                <FolderOpen />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title="Grid Snap">
                            <IconButton
                                onClick={() => setGridSnap(!gridSnap)}
                                sx={{
                                    color: gridSnap ? '#10b981' : '#64748b',
                                    bgcolor: gridSnap ? alpha('#10b981', 0.1) : 'transparent'
                                }}
                            >
                                <GridOn />
                            </IconButton>
                        </Tooltip>
                        <IconButton onClick={onClose} sx={{ color: '#94a3b8' }}>
                            <Close />
                        </IconButton>
                    </Box>
                </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 0, display: 'flex', height: 'calc(90vh - 140px)' }}>
                {/* Left Toolbar */}
                <Paper
                    elevation={0}
                    sx={{
                        width: 280,
                        bgcolor: alpha('#1e293b', 0.6),
                        borderRight: '1px solid #334155',
                        p: 2,
                        overflowY: 'auto'
                    }}
                >
                    {/* Tools */}
                    <Typography variant="caption" color="#64748b" fontWeight={600} mb={1} display="block">
                        TOOLS
                    </Typography>
                    <ToggleButtonGroup
                        value={editorMode}
                        exclusive
                        onChange={(_, value) => {
                            if (value) {
                                setEditorMode(value);
                                setSelectedZone(null);
                            }
                        }}
                        orientation="vertical"
                        fullWidth
                        sx={{
                            mb: 3,
                            '& .MuiToggleButton-root': {
                                color: '#94a3b8',
                                borderColor: '#334155',
                                justifyContent: 'flex-start',
                                py: 1.5,
                                '&.Mui-selected': {
                                    bgcolor: '#3b82f6',
                                    color: 'white',
                                    '&:hover': { bgcolor: '#2563eb' }
                                }
                            }
                        }}
                    >
                        <ToggleButton value="select">
                            <PanTool sx={{ mr: 1, fontSize: 20 }} />
                            Select & Edit
                        </ToggleButton>
                        <ToggleButton value="draw">
                            <CropSquare sx={{ mr: 1, fontSize: 20 }} />
                            Draw Zone
                        </ToggleButton>
                    </ToggleButtonGroup>

                    <Divider sx={{ borderColor: '#334155', my: 2 }} />

                    {/* Zone Properties */}
                    {editorMode === 'draw' && (
                        <>
                            <Typography variant="caption" color="#64748b" fontWeight={600} mb={2} display="block">
                                NEW ZONE
                            </Typography>

                            <TextField
                                fullWidth
                                size="small"
                                label="Zone Name"
                                value={newZone.name}
                                onChange={(e) => setNewZone({ ...newZone, name: e.target.value })}
                                sx={{
                                    mb: 2,
                                    '& .MuiInputBase-root': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: '#94a3b8' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                }}
                            />

                            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                <InputLabel sx={{ color: '#94a3b8' }}>Type</InputLabel>
                                <Select
                                    value={newZone.type}
                                    onChange={(e) => setNewZone({ ...newZone, type: e.target.value })}
                                    sx={{
                                        color: 'white',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                    }}
                                >
                                    <MenuItem value="Storage">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#3b82f6' }} />
                                            Storage
                                        </Box>
                                    </MenuItem>
                                    <MenuItem value="LoadingDock">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#f59e0b' }} />
                                            Loading Dock
                                        </Box>
                                    </MenuItem>
                                    <MenuItem value="Restricted">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#ef4444' }} />
                                            Restricted
                                        </Box>
                                    </MenuItem>
                                    <MenuItem value="Charging">
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: '#10b981' }} />
                                            Charging
                                        </Box>
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2,
                                    bgcolor: alpha('#10b981', 0.1),
                                    border: '1px solid #10b981',
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="caption" color="#10b981" fontWeight={600}>
                                    ✏️ How to Draw
                                </Typography>
                                <Typography variant="caption" color="#94a3b8" display="block" mt={0.5}>
                                    1. Click and hold on the map<br />
                                    2. Drag to size your zone<br />
                                    3. Release to create
                                </Typography>
                            </Paper>
                        </>
                    )}

                    {selectedZone && editorMode === 'select' && (
                        <>
                            <Typography variant="caption" color="#64748b" fontWeight={600} mb={2} display="block">
                                SELECTED ZONE
                            </Typography>

                            <TextField
                                fullWidth
                                size="small"
                                label="Name"
                                value={selectedZone.name}
                                onChange={(e) => setSelectedZone({ ...selectedZone, name: e.target.value })}
                                sx={{
                                    mb: 2,
                                    '& .MuiInputBase-root': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: '#94a3b8' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                }}
                            />

                            <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                                <InputLabel sx={{ color: '#94a3b8' }}>Type</InputLabel>
                                <Select
                                    value={selectedZone.type}
                                    onChange={(e) => setSelectedZone({ ...selectedZone, type: e.target.value })}
                                    sx={{
                                        color: 'white',
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                    }}
                                >
                                    <MenuItem value="Storage">Storage</MenuItem>
                                    <MenuItem value="LoadingDock">Loading Dock</MenuItem>
                                    <MenuItem value="Restricted">Restricted</MenuItem>
                                    <MenuItem value="Charging">Charging</MenuItem>
                                </Select>
                            </FormControl>

                            <Box display="flex" gap={1} mb={2}>
                                <TextField
                                    size="small"
                                    label="Width (m)"
                                    type="number"
                                    value={selectedZone.width.toFixed(1)}
                                    onChange={(e) => setSelectedZone({ ...selectedZone, width: parseFloat(e.target.value) })}
                                    sx={{
                                        flex: 1,
                                        '& .MuiInputBase-root': { color: 'white' },
                                        '& .MuiInputLabel-root': { color: '#94a3b8' },
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                    }}
                                />
                                <TextField
                                    size="small"
                                    label="Height (m)"
                                    type="number"
                                    value={selectedZone.height.toFixed(1)}
                                    onChange={(e) => setSelectedZone({ ...selectedZone, height: parseFloat(e.target.value) })}
                                    sx={{
                                        flex: 1,
                                        '& .MuiInputBase-root': { color: 'white' },
                                        '& .MuiInputLabel-root': { color: '#94a3b8' },
                                        '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                    }}
                                />
                            </Box>

                            <Stack spacing={1}>
                                <Button
                                    fullWidth
                                    variant="contained"
                                    startIcon={<Save />}
                                    onClick={handleSaveZone}
                                    sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
                                >
                                    Save Changes
                                </Button>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<ContentCopy />}
                                    onClick={handleDuplicateZone}
                                    sx={{ borderColor: '#3b82f6', color: '#3b82f6' }}
                                >
                                    Duplicate
                                </Button>
                                <Button
                                    fullWidth
                                    variant="outlined"
                                    startIcon={<Delete />}
                                    onClick={handleDeleteZone}
                                    sx={{ borderColor: '#ef4444', color: '#ef4444' }}
                                >
                                    Delete (Del)
                                </Button>
                            </Stack>

                            <Paper
                                elevation={0}
                                sx={{
                                    p: 1.5,
                                    mt: 2,
                                    bgcolor: alpha('#334155', 0.3),
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="caption" color="#64748b">
                                    <strong>Shortcuts:</strong> Del = Delete, Ctrl+D = Duplicate, Esc = Deselect
                                </Typography>
                            </Paper>
                        </>
                    )}
                </Paper>

                {/* Map Canvas */}
                <Box flex={1} position="relative" bgcolor="#0f172a">
                    <Box
                        ref={canvasRef}
                        onMouseDown={handleMapMouseDown}
                        onMouseMove={handleMapMouseMove}
                        onMouseUp={handleMapMouseUp}
                        onMouseLeave={() => {
                            if (isDrawing) {
                                setIsDrawing(false);
                                setDrawStart(null);
                                setDrawCurrent(null);
                            }
                        }}
                        sx={{
                            width: '100%',
                            height: '100%',
                            bgcolor: '#e2e8f0',
                            position: 'relative',
                            overflow: 'hidden',
                            cursor: editorMode === 'draw' ? 'crosshair' : 'default',
                            backgroundImage: showGrid
                                ? 'linear-gradient(#cbd5e1 1px, transparent 1px), linear-gradient(90deg, #cbd5e1 1px, transparent 1px)'
                                : 'none',
                            backgroundSize: '50px 50px',
                            transform: `scale(${zoom})`,
                            transformOrigin: 'center center',
                            transition: 'transform 0.2s',
                            userSelect: 'none'
                        }}
                    >
                        {/* Existing Zones */}
                        {currentMapZones.map((zone: any) => (
                            <Box
                                key={zone.id}
                                data-zone-id={zone.id}
                                onClick={(e) => handleZoneClick(zone, e)}
                                sx={{
                                    position: 'absolute',
                                    left: `${projectX(zone.x || 0)}%`,
                                    top: `${projectY(zone.y || 0)}%`,
                                    width: `${((zone.width || 10) / mapWidth) * (100 - 2 * mapPaddingPercent)}%`,
                                    height: `${((zone.height || 10) / mapHeight) * (100 - 2 * mapPaddingPercent)}%`,
                                    bgcolor: alpha(getZoneColor(zone.type), 0.2),
                                    border: `3px ${selectedZone?.id === zone.id ? 'solid' : 'dashed'} ${getZoneColor(zone.type)}`,
                                    borderRadius: 2,
                                    cursor: editorMode === 'select' ? 'pointer' : 'default',
                                    transition: 'all 0.2s',
                                    '&:hover': editorMode === 'select' ? {
                                        bgcolor: alpha(getZoneColor(zone.type), 0.3),
                                        transform: 'scale(1.02)',
                                        boxShadow: `0 4px 12px ${alpha(getZoneColor(zone.type), 0.4)}`
                                    } : {},
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    boxShadow: selectedZone?.id === zone.id ? `0 0 0 4px ${alpha(getZoneColor(zone.type), 0.3)}` : 'none'
                                }}
                            >
                                <Chip
                                    label={zone.name}
                                    size="small"
                                    sx={{
                                        bgcolor: alpha(getZoneColor(zone.type), 0.9),
                                        color: 'white',
                                        fontWeight: 700,
                                        fontSize: '0.75rem',
                                        pointerEvents: 'none'
                                    }}
                                />
                            </Box>
                        ))}

                        {/* Drawing Preview */}
                        {drawingPreview && drawingPreview.width > 0 && drawingPreview.height > 0 && (
                            <Box
                                sx={{
                                    position: 'absolute',
                                    left: `${projectX(drawingPreview.x)}%`,
                                    top: `${projectY(drawingPreview.y)}%`,
                                    width: `${(drawingPreview.width / mapWidth) * (100 - 2 * mapPaddingPercent)}%`,
                                    height: `${(drawingPreview.height / mapHeight) * (100 - 2 * mapPaddingPercent)}%`,
                                    bgcolor: alpha(getZoneColor(newZone.type || 'Storage'), 0.3),
                                    border: `3px dashed ${getZoneColor(newZone.type || 'Storage')}`,
                                    borderRadius: 2,
                                    pointerEvents: 'none',
                                    animation: 'pulse 1s infinite',
                                    '@keyframes pulse': {
                                        '0%, 100%': { opacity: 0.6 },
                                        '50%': { opacity: 1 }
                                    }
                                }}
                            />
                        )}
                    </Box>

                    {/* Zoom Controls */}
                    <Paper
                        elevation={3}
                        sx={{
                            position: 'absolute',
                            bottom: 20,
                            right: 20,
                            p: 1,
                            bgcolor: alpha('#1e293b', 0.9),
                            backdropFilter: 'blur(8px)',
                            border: '1px solid #334155'
                        }}
                    >
                        <Stack spacing={1}>
                            <IconButton
                                size="small"
                                onClick={() => setZoom(Math.min(zoom + 0.1, 2))}
                                sx={{ color: '#94a3b8' }}
                            >
                                <ZoomIn />
                            </IconButton>
                            <Typography variant="caption" color="#94a3b8" textAlign="center">
                                {Math.round(zoom * 100)}%
                            </Typography>
                            <IconButton
                                size="small"
                                onClick={() => setZoom(Math.max(zoom - 0.1, 0.5))}
                                sx={{ color: '#94a3b8' }}
                            >
                                <ZoomOut />
                            </IconButton>
                        </Stack>
                    </Paper>
                </Box>
            </DialogContent>

            <DialogActions sx={{ bgcolor: '#1e293b', borderTop: '1px solid #334155', p: 2 }}>
                <Typography variant="caption" color="#64748b" flex={1}>
                    {currentMapZones.length} zones • Grid: {gridSnap ? 'ON' : 'OFF'}
                </Typography>
                <Button onClick={onClose} sx={{ color: '#94a3b8' }}>
                    Close
                </Button>
                <Button
                    variant="contained"
                    startIcon={<Save />}
                    onClick={onClose}
                    sx={{ bgcolor: '#3b82f6' }}
                >
                    Done
                </Button>
            </DialogActions>

            {/* Map Selector Dialog */}
            <Dialog
                open={showMapSelector}
                onClose={() => setShowMapSelector(false)}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    sx: {
                        bgcolor: '#1e293b',
                        backgroundImage: 'none'
                    }
                }}
            >
                <DialogTitle sx={{ borderBottom: '1px solid #334155' }}>
                    <Typography variant="h6" color="white" fontWeight={700}>
                        Load Map Layout
                    </Typography>
                </DialogTitle>
                <DialogContent sx={{ p: 0 }}>
                    <List>
                        {mapLayouts?.map((layout: any) => (
                            <ListItemButton
                                key={layout.id}
                                onClick={() => {
                                    setCurrentMapId(layout.id);
                                    setShowMapSelector(false);
                                    setSelectedZone(null);
                                }}
                                sx={{
                                    borderBottom: '1px solid #334155',
                                    '&:hover': { bgcolor: alpha('#3b82f6', 0.1) }
                                }}
                            >
                                <ListItemIcon>
                                    {currentMapId === layout.id ? (
                                        <Check sx={{ color: '#10b981' }} />
                                    ) : (
                                        <MapIcon sx={{ color: '#64748b' }} />
                                    )}
                                </ListItemIcon>
                                <ListItemText
                                    primary={layout.name}
                                    secondary={`${layout.width}m × ${layout.height}m`}
                                    primaryTypographyProps={{ color: 'white', fontWeight: currentMapId === layout.id ? 700 : 400 }}
                                    secondaryTypographyProps={{ color: '#64748b' }}
                                />
                            </ListItemButton>
                        ))}
                    </List>
                    <Box p={2} borderTop="1px solid #334155">
                        <Typography variant="caption" color="#64748b" mb={1} display="block">
                            CREATE NEW MAP
                        </Typography>
                        <Box display="flex" gap={1}>
                            <TextField
                                size="small"
                                placeholder="Map name..."
                                value={newMapName}
                                onChange={(e) => setNewMapName(e.target.value)}
                                fullWidth
                                sx={{
                                    '& .MuiInputBase-root': { color: 'white' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                }}
                            />
                            <Button
                                variant="contained"
                                startIcon={<Add />}
                                onClick={handleCreateNewMap}
                                disabled={!newMapName.trim()}
                                sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
                            >
                                Create
                            </Button>
                        </Box>
                    </Box>
                </DialogContent>
            </Dialog>
        </Dialog>
    );
};
