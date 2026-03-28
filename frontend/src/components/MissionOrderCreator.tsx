import React, { useState, useRef } from 'react';
import {
    Box,
    Paper,
    Typography,
    Button,
    TextField,
    Select,
    MenuItem,
    FormControl,
    InputLabel,
    IconButton,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Stepper,
    Step,
    StepLabel,
    Card,
    CardContent,
    Grid,
    Tooltip,
    alpha,
    Divider,
    ToggleButtonGroup,
    ToggleButton
} from '@mui/material';
import {
    Add,
    Delete,
    PlayArrow,
    Save,
    Close,
    DragIndicator,
    SmartToy,
    Place,
    Timeline,
    ContentCopy,
    ArrowUpward,
    ArrowDownward,
    CloudUpload,
    Download
} from '@mui/icons-material';
import { useRobots } from '../hooks/useRobots';
import { useWaypoints, useZones } from '../hooks/useMapData';
import { useCustomWaypoints } from '../contexts/WaypointContext';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import apiClient from '../api/client';
import { mapApi } from '../api/mapApi';

interface Task {
    id: string;
    robot_id: string;
    action: 'navigate' | 'pick' | 'drop' | 'charge' | 'patrol';
    waypoint_id: string;
    sequence_number: number;
    parallel_group: number | null;
    description: string;
}

interface MissionOrder {
    name: string;
    description: string;
    priority: number;
    execution_mode: 'sequential' | 'parallel' | 'mixed';
    tasks: Task[];
}

export const MissionOrderCreator: React.FC = () => {
    const queryClient = useQueryClient();
    const { data: robots } = useRobots();
    const { data: backendWaypoints } = useWaypoints();
    const { customWaypoints } = useCustomWaypoints();
    const { data: zones } = useZones();

    // Merge backend and custom waypoints
    const waypoints = [
        ...(backendWaypoints || []),
        ...(customWaypoints || [])
    ];

    const [open, setOpen] = useState(false);
    const [activeStep, setActiveStep] = useState(0);

    const [orderData, setOrderData] = useState<MissionOrder>({
        name: '',
        description: '',
        priority: 5,
        execution_mode: 'sequential',
        tasks: []
    });

    const [currentTask, setCurrentTask] = useState<Partial<Task>>({
        robot_id: '',
        action: 'navigate',
        waypoint_id: '',
        sequence_number: 1,
        parallel_group: null,
        description: ''
    });

    const createOrderMutation = useMutation({
        mutationFn: async (order: MissionOrder) => {
            const response = await apiClient.post('/mission-orders/', order);
            return response.data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['mission-orders'] });
            handleClose();
        }
    });

    const executeOrderMutation = useMutation({
        mutationFn: async (orderId: string) => {
            const response = await apiClient.post(`/mission-orders/${orderId}/execute`);
            return response.data;
        }
    });

    const syncWaypoints = async () => {
        const backendIds = new Set((backendWaypoints || []).map((wp: any) => wp.id));
        const neededIds = new Set(orderData.tasks.map(t => t.waypoint_id));

        for (const id of Array.from(neededIds)) {
            if (!backendIds.has(id)) {
                const customWp = customWaypoints.find(wp => wp.id === id);
                if (customWp) {
                    try {
                        let assignedZoneId = null;
                        const mapWidth = 50;
                        const mapHeight = 40;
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
                            zone_id: assignedZoneId,
                            map_layout_id: 'default'
                        });
                    } catch (err) {
                        console.warn(`Failed to sync waypoint ${id} to backend.`, err);
                    }
                }
            }
        }
    };

    const handleAddTask = () => {
        if (!currentTask.robot_id || !currentTask.waypoint_id) return;

        const newTask: Task = {
            id: `task-${Date.now()}`,
            robot_id: currentTask.robot_id!,
            action: currentTask.action!,
            waypoint_id: currentTask.waypoint_id!,
            sequence_number: orderData.tasks.length + 1,
            parallel_group: currentTask.parallel_group ?? null,
            description: currentTask.description || ''
        };

        setOrderData({
            ...orderData,
            tasks: [...orderData.tasks, newTask]
        });

        setCurrentTask({
            robot_id: '',
            action: 'navigate',
            waypoint_id: '',
            sequence_number: orderData.tasks.length + 2,
            parallel_group: null,
            description: ''
        });
    };

    const handleRemoveTask = (taskId: string) => {
        setOrderData({
            ...orderData,
            tasks: orderData.tasks.filter(t => t.id !== taskId)
        });
    };

    const handleMoveTask = (index: number, direction: 'up' | 'down') => {
        const newTasks = [...orderData.tasks];
        const newIndex = direction === 'up' ? index - 1 : index + 1;

        if (newIndex < 0 || newIndex >= newTasks.length) return;

        [newTasks[index], newTasks[newIndex]] = [newTasks[newIndex], newTasks[index]];

        // Update sequence numbers
        newTasks.forEach((task, idx) => {
            task.sequence_number = idx + 1;
        });

        setOrderData({ ...orderData, tasks: newTasks });
    };

    const handleSaveOrder = async () => {
        await syncWaypoints();
        createOrderMutation.mutate(orderData);
    };

    const handleSaveAndExecute = async () => {
        await syncWaypoints();
        const result = await createOrderMutation.mutateAsync(orderData);
        if (result?.id) {
            await executeOrderMutation.mutateAsync(result.id);
        }
    };

    const handleClose = () => {
        setOpen(false);
        setActiveStep(0);
        setOrderData({
            name: '',
            description: '',
            priority: 5,
            execution_mode: 'sequential',
            tasks: []
        });
    };

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleDownload = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(orderData, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", `mission_order_${orderData.name || 'untitled'}.json`);
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    };

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const json = JSON.parse(e.target?.result as string);
                // Basic validation
                if (json.tasks && Array.isArray(json.tasks)) {
                    setOrderData(json);
                    setActiveStep(2); // Jump to review step
                } else {
                    alert('Invalid mission order file format');
                }
            } catch (error) {
                console.error('Error parsing JSON:', error);
                alert('Error parsing JSON file');
            }
        };
        reader.readAsText(file);
        // Reset input value so same file can be selected again
        event.target.value = '';
    };

    const getActionColor = (action: string) => {
        switch (action) {
            case 'navigate': return '#3b82f6';
            case 'pick': return '#10b981';
            case 'drop': return '#f59e0b';
            case 'charge': return '#8b5cf6';
            case 'patrol': return '#06b6d4';
            default: return '#94a3b8';
        }
    };

    const steps = ['Order Details', 'Add Tasks', 'Review & Execute'];

    return (
        <>
            <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpen(true)}
                sx={{
                    background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                    color: '#000',
                    boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
                    '&:hover': {
                        background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)',
                        boxShadow: '0 6px 20px 0 rgba(0, 227, 150, 0.6)',
                        transform: 'translateY(-2px)'
                    },
                    fontWeight: 700,
                    transition: 'all 0.3s ease',
                    borderRadius: 2
                }}
            >
                Create Mission Order
            </Button>

            <Dialog
                open={open}
                onClose={handleClose}
                maxWidth="lg"
                fullWidth
                PaperProps={{
                    sx: {
                        background: 'linear-gradient(135deg, rgba(11, 15, 25, 0.95) 0%, rgba(17, 24, 39, 0.95) 100%)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(0, 227, 150, 0.2)', // Green subtle border
                        boxShadow: '0 0 40px rgba(0, 0, 0, 0.8), 0 0 10px rgba(0, 227, 150, 0.1)',
                        minHeight: '80vh',
                        borderRadius: 3
                    }
                }}
            >
                <DialogTitle sx={{ borderBottom: '1px solid rgba(255, 255, 255, 0.08)', background: 'rgba(255,255,255,0.02)' }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                        <Box display="flex" alignItems="center" gap={2}>
                            <Timeline sx={{ color: '#00E396', fontSize: 32, filter: 'drop-shadow(0 0 5px rgba(0,227,150,0.5))' }} />
                            <Box>
                                <Typography variant="h5" sx={{
                                    fontWeight: 800,
                                    background: 'linear-gradient(90deg, #fff, #00E396)',
                                    WebkitBackgroundClip: 'text',
                                    WebkitTextFillColor: 'transparent',
                                }}>
                                    Mission Order Creator
                                </Typography>
                                <Typography variant="caption" color="#94a3b8">
                                    Coordinate multiple robots with complex task sequences
                                </Typography>
                            </Box>
                        </Box>
                        <IconButton onClick={handleClose} sx={{
                            color: '#94a3b8',
                            '&:hover': { color: '#ef4444', background: 'rgba(239, 68, 68, 0.1)' }
                        }}>
                            <Close />
                        </IconButton>
                    </Box>
                </DialogTitle>

                <DialogContent sx={{ background: 'transparent', p: 3 }}>
                    <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
                        {steps.map((label) => (
                            <Step key={label}>
                                <StepLabel
                                    sx={{
                                        '& .MuiStepLabel-label': { color: '#64748b' },
                                        '& .MuiStepLabel-label.Mui-active': { color: '#00E396', fontWeight: 600, textShadow: '0 0 10px rgba(0,227,150,0.4)' },
                                        '& .MuiStepLabel-label.Mui-completed': { color: '#00E396' },
                                        '& .MuiStepIcon-root': { color: '#334155' },
                                        '& .MuiStepIcon-root.Mui-active': { color: '#00E396' },
                                        '& .MuiStepIcon-root.Mui-completed': { color: '#00E396' },
                                    }}
                                >
                                    {label}
                                </StepLabel>
                            </Step>
                        ))}
                    </Stepper>

                    {/* Step 1: Order Details */}
                    {activeStep === 0 && (
                        <Box>
                            <TextField
                                fullWidth
                                label="Order Name"
                                value={orderData.name}
                                onChange={(e) => setOrderData({ ...orderData, name: e.target.value })}
                                sx={{
                                    mb: 3,
                                    '& .MuiInputBase-root': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: '#94a3b8' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                }}
                            />

                            <TextField
                                fullWidth
                                multiline
                                rows={3}
                                label="Description"
                                value={orderData.description}
                                onChange={(e) => setOrderData({ ...orderData, description: e.target.value })}
                                sx={{
                                    mb: 3,
                                    '& .MuiInputBase-root': { color: 'white' },
                                    '& .MuiInputLabel-root': { color: '#94a3b8' },
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                }}
                            />

                            <Box display="flex" gap={2}>
                                <FormControl fullWidth>
                                    <InputLabel sx={{ color: '#94a3b8' }}>Priority</InputLabel>
                                    <Select
                                        value={orderData.priority}
                                        onChange={(e) => setOrderData({ ...orderData, priority: Number(e.target.value) })}
                                        sx={{
                                            color: 'white',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                        }}
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(p => (
                                            <MenuItem key={p} value={p}>Priority {p}</MenuItem>
                                        ))}
                                    </Select>
                                </FormControl>

                                <FormControl fullWidth>
                                    <InputLabel sx={{ color: '#94a3b8' }}>Execution Mode</InputLabel>
                                    <Select
                                        value={orderData.execution_mode}
                                        onChange={(e) => setOrderData({ ...orderData, execution_mode: e.target.value as any })}
                                        sx={{
                                            color: 'white',
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                        }}
                                    >
                                        <MenuItem value="sequential">Sequential (One by One)</MenuItem>
                                        <MenuItem value="parallel">Parallel (All at Once)</MenuItem>
                                        <MenuItem value="mixed">Mixed (Groups)</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>

                            <Paper
                                elevation={0}
                                sx={{
                                    mt: 3,
                                    p: 2,
                                    bgcolor: alpha('#3b82f6', 0.1),
                                    border: '1px solid #3b82f6',
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="caption" color="#3b82f6" fontWeight={600}>
                                    💡 Execution Modes
                                </Typography>
                                <Typography variant="caption" color="#94a3b8" display="block" mt={0.5}>
                                    <strong>Sequential:</strong> Tasks run one after another<br />
                                    <strong>Parallel:</strong> All tasks start simultaneously<br />
                                    <strong>Mixed:</strong> Group tasks to run in parallel, groups run sequentially
                                </Typography>
                            </Paper>
                        </Box>
                    )}

                    {/* Step 2: Add Tasks */}
                    {activeStep === 1 && (
                        <Box>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3,
                                    mb: 3,
                                    bgcolor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="h6" color="white" mb={2} fontWeight={700}>
                                    Add New Task
                                </Typography>

                                <Box display="flex" flexDirection="column" gap={2}>
                                    <Box display="flex" gap={2}>
                                        <FormControl fullWidth size="small">
                                            <InputLabel sx={{ color: '#94a3b8' }}>Robot</InputLabel>
                                            <Select
                                                value={currentTask.robot_id}
                                                onChange={(e) => setCurrentTask({ ...currentTask, robot_id: e.target.value })}
                                                sx={{
                                                    color: 'white',
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                                }}
                                            >
                                                {robots?.robots?.map((robot: any) => (
                                                    <MenuItem key={robot.id} value={robot.id}>
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            <SmartToy fontSize="small" />
                                                            {robot.name}
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>

                                        <FormControl fullWidth size="small">
                                            <InputLabel sx={{ color: '#94a3b8' }}>Action</InputLabel>
                                            <Select
                                                value={currentTask.action}
                                                onChange={(e) => setCurrentTask({ ...currentTask, action: e.target.value as any })}
                                                sx={{
                                                    color: 'white',
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                                }}
                                            >
                                                <MenuItem value="navigate">Navigate</MenuItem>
                                                <MenuItem value="pick">Pick</MenuItem>
                                                <MenuItem value="drop">Drop</MenuItem>
                                                <MenuItem value="charge">Charge</MenuItem>
                                                <MenuItem value="patrol">Patrol</MenuItem>
                                            </Select>
                                        </FormControl>
                                    </Box>

                                    <Box display="flex" gap={2}>
                                        <FormControl fullWidth size="small" sx={{ flex: orderData.execution_mode === 'mixed' ? 2 : 1 }}>
                                            <InputLabel sx={{ color: '#94a3b8' }}>Waypoint</InputLabel>
                                            <Select
                                                value={currentTask.waypoint_id}
                                                onChange={(e) => setCurrentTask({ ...currentTask, waypoint_id: e.target.value })}
                                                sx={{
                                                    color: 'white',
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                                }}
                                            >
                                                {waypoints?.map((wp: any) => (
                                                    <MenuItem key={wp.id} value={wp.id}>
                                                        <Box display="flex" alignItems="center" gap={1}>
                                                            <Place fontSize="small" />
                                                            {wp.id}
                                                        </Box>
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>

                                        {orderData.execution_mode === 'mixed' && (
                                            <TextField
                                                fullWidth
                                                size="small"
                                                type="number"
                                                label="Parallel Group"
                                                value={currentTask.parallel_group ?? ''}
                                                onChange={(e) => setCurrentTask({
                                                    ...currentTask,
                                                    parallel_group: e.target.value ? Number(e.target.value) : null
                                                })}
                                                sx={{
                                                    flex: 1,
                                                    '& .MuiInputBase-root': { color: 'white' },
                                                    '& .MuiInputLabel-root': { color: '#94a3b8' },
                                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                                }}
                                            />
                                        )}
                                    </Box>

                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Description (Optional)"
                                        value={currentTask.description}
                                        onChange={(e) => setCurrentTask({ ...currentTask, description: e.target.value })}
                                        sx={{
                                            '& .MuiInputBase-root': { color: 'white' },
                                            '& .MuiInputLabel-root': { color: '#94a3b8' },
                                            '& .MuiOutlinedInput-notchedOutline': { borderColor: '#334155' }
                                        }}
                                    />
                                </Box>

                                <Button
                                    fullWidth
                                    variant="contained"
                                    startIcon={<Add />}
                                    onClick={handleAddTask}
                                    disabled={!currentTask.robot_id || !currentTask.waypoint_id}
                                    sx={{
                                        mt: 2,
                                        bgcolor: '#10b981',
                                        '&:hover': { bgcolor: '#059669' }
                                    }}
                                >
                                    Add Task
                                </Button>
                            </Paper>

                            {/* Task List */}
                            <Typography variant="h6" color="white" mb={2} fontWeight={700}>
                                Tasks ({orderData.tasks.length})
                            </Typography>

                            {orderData.tasks.map((task, index) => (
                                <Card
                                    key={task.id}
                                    sx={{
                                        mb: 2,
                                        bgcolor: '#1e293b',
                                        border: '1px solid #334155'
                                    }}
                                >
                                    <CardContent>
                                        <Box display="flex" justifyContent="space-between" alignItems="center">
                                            <Box display="flex" alignItems="center" gap={2} flex={1}>
                                                <DragIndicator sx={{ color: '#64748b' }} />
                                                <Chip
                                                    label={`#${task.sequence_number}`}
                                                    size="small"
                                                    sx={{ bgcolor: '#334155', color: 'white', fontWeight: 700 }}
                                                />
                                                <Chip
                                                    label={task.robot_id}
                                                    size="small"
                                                    icon={<SmartToy />}
                                                    sx={{ bgcolor: alpha('#3b82f6', 0.2), color: '#3b82f6' }}
                                                />
                                                <Chip
                                                    label={task.action}
                                                    size="small"
                                                    sx={{ bgcolor: alpha(getActionColor(task.action), 0.2), color: getActionColor(task.action) }}
                                                />
                                                <Chip
                                                    label={task.waypoint_id}
                                                    size="small"
                                                    icon={<Place />}
                                                    sx={{ bgcolor: alpha('#10b981', 0.2), color: '#10b981' }}
                                                />
                                                {task.parallel_group && (
                                                    <Chip
                                                        label={`Group ${task.parallel_group}`}
                                                        size="small"
                                                        sx={{ bgcolor: alpha('#f59e0b', 0.2), color: '#f59e0b' }}
                                                    />
                                                )}
                                            </Box>

                                            <Box display="flex" gap={1}>
                                                <Tooltip title="Move Up">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleMoveTask(index, 'up')}
                                                        disabled={index === 0}
                                                        sx={{ color: '#94a3b8' }}
                                                    >
                                                        <ArrowUpward fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Move Down">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleMoveTask(index, 'down')}
                                                        disabled={index === orderData.tasks.length - 1}
                                                        sx={{ color: '#94a3b8' }}
                                                    >
                                                        <ArrowDownward fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Delete">
                                                    <IconButton
                                                        size="small"
                                                        onClick={() => handleRemoveTask(task.id)}
                                                        sx={{ color: '#ef4444' }}
                                                    >
                                                        <Delete fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Box>
                                        </Box>
                                        {task.description && (
                                            <Typography variant="caption" color="#64748b" display="block" mt={1}>
                                                {task.description}
                                            </Typography>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}

                            {orderData.tasks.length === 0 && (
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 4,
                                        textAlign: 'center',
                                        bgcolor: alpha('#334155', 0.3),
                                        border: '1px dashed #334155'
                                    }}
                                >
                                    <Typography color="#64748b">
                                        No tasks added yet. Add your first task above.
                                    </Typography>
                                </Paper>
                            )}
                        </Box>
                    )}

                    {/* Step 3: Review */}
                    {activeStep === 2 && (
                        <Box>
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 3,
                                    mb: 3,
                                    bgcolor: '#1e293b',
                                    border: '1px solid #334155',
                                    borderRadius: 2
                                }}
                            >
                                <Typography variant="h6" color="white" mb={2} fontWeight={700}>
                                    Order Summary
                                </Typography>
                                <Box display="flex" flexDirection="column" gap={2}>
                                    <Box display="flex" gap={2}>
                                        <Box flex={2}>
                                            <Typography variant="caption" color="#64748b">Name</Typography>
                                            <Typography color="white" fontWeight={600}>{orderData.name}</Typography>
                                        </Box>
                                        <Box flex={1}>
                                            <Typography variant="caption" color="#64748b">Priority</Typography>
                                            <Typography color="white" fontWeight={600}>{orderData.priority}</Typography>
                                        </Box>
                                        <Box flex={1}>
                                            <Typography variant="caption" color="#64748b">Mode</Typography>
                                            <Typography color="white" fontWeight={600}>{orderData.execution_mode}</Typography>
                                        </Box>
                                    </Box>
                                    <Box>
                                        <Typography variant="caption" color="#64748b">Description</Typography>
                                        <Typography color="white">{orderData.description || 'No description'}</Typography>
                                    </Box>
                                </Box>
                            </Paper>

                            <Typography variant="h6" color="white" mb={2} fontWeight={700}>
                                Task Timeline ({orderData.tasks.length} tasks)
                            </Typography>

                            {orderData.tasks.map((task, index) => (
                                <Box key={task.id} display="flex" alignItems="center" mb={2}>
                                    <Box
                                        sx={{
                                            width: 40,
                                            height: 40,
                                            borderRadius: '50%',
                                            bgcolor: alpha(getActionColor(task.action), 0.2),
                                            border: `2px solid ${getActionColor(task.action)}`,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: getActionColor(task.action),
                                            fontWeight: 700
                                        }}
                                    >
                                        {index + 1}
                                    </Box>
                                    <Box
                                        flex={1}
                                        ml={2}
                                        p={2}
                                        sx={{
                                            bgcolor: '#1e293b',
                                            border: '1px solid #334155',
                                            borderRadius: 2
                                        }}
                                    >
                                        <Box display="flex" gap={1} mb={0.5}>
                                            <Chip label={task.robot_id} size="small" sx={{ bgcolor: '#334155', color: 'white' }} />
                                            <Chip label={task.action} size="small" sx={{ bgcolor: alpha(getActionColor(task.action), 0.2), color: getActionColor(task.action) }} />
                                            <Chip label={task.waypoint_id} size="small" sx={{ bgcolor: alpha('#10b981', 0.2), color: '#10b981' }} />
                                        </Box>
                                        {task.description && (
                                            <Typography variant="caption" color="#64748b">{task.description}</Typography>
                                        )}
                                    </Box>
                                </Box>
                            ))}
                        </Box>
                    )}
                </DialogContent>

                <DialogActions sx={{
                    background: 'rgba(0,0,0,0.2)',
                    borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                    p: 3,
                    justifyContent: 'space-between'
                }}>
                    <Box>
                        <input
                            type="file"
                            accept=".json"
                            ref={fileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleFileUpload}
                        />
                        <Button
                            startIcon={<CloudUpload />}
                            onClick={() => fileInputRef.current?.click()}
                            sx={{
                                color: '#94a3b8',
                                mr: 1,
                                '&:hover': { color: '#e2e8f0', background: 'rgba(255,255,255,0.05)' }
                            }}
                        >
                            Import
                        </Button>
                        <Button
                            startIcon={<Download />}
                            onClick={handleDownload}
                            disabled={orderData.tasks.length === 0}
                            sx={{
                                color: '#94a3b8',
                                '&:hover': { color: '#e2e8f0', background: 'rgba(255,255,255,0.05)' }
                            }}
                        >
                            Download
                        </Button>
                    </Box>

                    <Box>
                        <Button
                            onClick={handleClose}
                            sx={{
                                color: '#94a3b8',
                                mr: 1,
                                '&:hover': { color: '#e2e8f0', background: 'rgba(255,255,255,0.05)' }
                            }}
                        >
                            Cancel
                        </Button>
                        {activeStep > 0 && (
                            <Button
                                onClick={() => setActiveStep(activeStep - 1)}
                                sx={{
                                    color: '#94a3b8',
                                    mr: 1,
                                    '&:hover': { color: '#e2e8f0', background: 'rgba(255,255,255,0.05)' }
                                }}
                            >
                                Back
                            </Button>
                        )}
                        {activeStep < steps.length - 1 ? (
                            <Button
                                variant="contained"
                                onClick={() => setActiveStep(activeStep + 1)}
                                disabled={activeStep === 0 && !orderData.name}
                                sx={{
                                    background: 'linear-gradient(45deg, #3b82f6 30%, #2563eb 90%)',
                                    fontWeight: 'bold',
                                    boxShadow: '0 4px 14px 0 rgba(59, 130, 246, 0.4)',
                                    '&:hover': { background: 'linear-gradient(45deg, #2563eb 30%, #1d4ed8 90%)', boxShadow: '0 6px 20px 0 rgba(59, 130, 246, 0.6)' }
                                }}
                            >
                                Next
                            </Button>
                        ) : (
                            <>
                                <Button
                                    variant="outlined"
                                    startIcon={<Save />}
                                    onClick={handleSaveOrder}
                                    sx={{
                                        borderColor: '#00E396',
                                        color: '#00E396',
                                        mr: 1,
                                        '&:hover': { borderColor: '#00b87a', background: 'rgba(0, 227, 150, 0.1)' }
                                    }}
                                >
                                    Save
                                </Button>
                                <Button
                                    variant="contained"
                                    startIcon={<PlayArrow />}
                                    onClick={handleSaveAndExecute}
                                    disabled={orderData.tasks.length === 0}
                                    sx={{
                                        background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                                        color: '#000',
                                        fontWeight: 'bold',
                                        boxShadow: '0 0 15px rgba(0, 227, 150, 0.4)',
                                        '&:hover': { background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)', boxShadow: '0 0 20px rgba(0, 227, 150, 0.6)' }
                                    }}
                                >
                                    Save & Execute
                                </Button>
                            </>
                        )}
                    </Box>
                </DialogActions>
            </Dialog >
        </>
    );
};
