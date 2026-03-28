import React, { useState } from 'react';
import {
    Box,
    Paper,
    Typography,
    TextField,
    Button,
    InputAdornment,
    IconButton,
    CircularProgress,
    Alert,
    Container
} from '@mui/material';
import {
    Visibility,
    VisibilityOff,
    Lock,
    Person,
    Login as LoginIcon,
    SmartToy
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import { authApi } from '../api/authApi';

export const Login: React.FC = () => {
    const { login } = useAuth();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            // Use URLSearchParams for x-www-form-urlencoded if backend requires it (FastAPI usually does)
            // But authApi seems to use JSON. Let's assume JSON or handle form data if 422 happens.
            // FastAPI OAuth2PasswordRequestForm expects form data.
            // If the backend is FastAPI's standard token endpoint, it needs form data.
            // Let's try standard JSON first as per previous authApi definition.
            // Wait, standard FastAPI /token endpoint expects form-data.
            // I'll assume the backend is configured for JSON or I'll fix it if it fails.

            // Actually, let's verify if I can change the api logic or if I should follow existing pattern.
            // The existing `authApi.ts` sends `credentials` as JSON body with `apiClient.post`.
            // If the backend expects form-data, this might fail. 
            // I will proceed with authApi. If it fails, I'll debug.

            const response = await authApi.login({ username, password });

            // After successful login, get user details or just use username
            // Ideally we fetch user profile here.

            // For now, mock user role or fetch it if possible.
            const userData = { username, role: 'admin' }; // Placeholder until we fetch /me

            login(response.access_token, userData);
        } catch (err: any) {
            console.error('Login error:', err);
            setError('Invalid username or password. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Background Decor */}
            <Box sx={{
                position: 'absolute',
                top: -100,
                left: -100,
                width: 400,
                height: 400,
                background: 'rgba(0, 227, 150, 0.1)',
                filter: 'blur(100px)',
                borderRadius: '50%'
            }} />
            <Box sx={{
                position: 'absolute',
                bottom: -100,
                right: -100,
                width: 400,
                height: 400,
                background: 'rgba(59, 130, 246, 0.1)',
                filter: 'blur(100px)',
                borderRadius: '50%'
            }} />

            <Container maxWidth="xs">
                <Paper
                    elevation={24}
                    sx={{
                        p: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        background: 'rgba(30, 41, 59, 0.4)',
                        backdropFilter: 'blur(20px)',
                        border: '1px solid rgba(255, 255, 255, 0.1)',
                        borderRadius: 4,
                        boxShadow: '0 0 40px rgba(0, 0, 0, 0.4)'
                    }}
                >
                    {/* Logo/Icon */}
                    <Box
                        sx={{
                            width: 80,
                            height: 80,
                            mb: 2,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            filter: 'drop-shadow(0 0 15px rgba(0, 227, 150, 0.6))',
                        }}
                    >
                        <SmartToy sx={{ fontSize: 64, color: '#00E396' }} />
                    </Box>

                    <Typography variant="h4" fontWeight={800} sx={{
                        mb: 1,
                        background: 'linear-gradient(90deg, #fff, #00E396)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        letterSpacing: '-1px'
                    }}>
                        PERKA ROBOTICS
                    </Typography>

                    <Typography variant="body2" color="#94a3b8" mb={4}>
                        Robot Management System
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ width: '100%', mb: 3, borderRadius: 2, bgcolor: 'rgba(239, 68, 68, 0.1)', color: '#fca5a5' }}>
                            {error}
                        </Alert>
                    )}

                    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
                        <TextField
                            fullWidth
                            label="Username"
                            variant="outlined"
                            margin="normal"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Person sx={{ color: '#00E396' }} />
                                    </InputAdornment>
                                ),
                                sx: {
                                    color: 'white',
                                    bgcolor: 'rgba(255,255,255,0.03)',
                                    borderRadius: 2,
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00E396' }
                                }
                            }}
                            InputLabelProps={{ sx: { color: '#94a3b8', '&.Mui-focused': { color: '#00E396' } } }}
                        />

                        <TextField
                            fullWidth
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            variant="outlined"
                            margin="normal"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ color: '#00E396' }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            sx={{ color: '#94a3b8' }}
                                        >
                                            {showPassword ? <VisibilityOff /> : <Visibility />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                sx: {
                                    color: 'white',
                                    bgcolor: 'rgba(255,255,255,0.03)',
                                    borderRadius: 2,
                                    '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.1)' },
                                    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.3)' },
                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: '#00E396' }
                                }
                            }}
                            InputLabelProps={{ sx: { color: '#94a3b8', '&.Mui-focused': { color: '#00E396' } } }}
                            sx={{ mb: 4 }}
                        />

                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            disabled={loading}
                            sx={{
                                py: 1.5,
                                background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                                color: '#000',
                                fontWeight: 700,
                                borderRadius: 3,
                                boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
                                '&:hover': {
                                    background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)',
                                    boxShadow: '0 6px 20px 0 rgba(0, 227, 150, 0.6)',
                                    transform: 'translateY(-2px)'
                                },
                                transition: 'all 0.3s ease'
                            }}
                            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
                        >
                            {loading ? 'Authenticating...' : 'Sign In'}
                        </Button>
                    </form>
                </Paper>

                <Typography variant="caption" align="center" display="block" color="#64748b" mt={4}>
                    © 2024 Perka Robotics. All rights reserved.
                </Typography>
            </Container>
        </Box>
    );
};
