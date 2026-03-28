import React, { useState } from 'react';
import {
  Container,
  Box,
  Typography,
  CircularProgress,
  Alert,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Avatar,
  Chip,
  IconButton,
  Tooltip,
  Button,
  alpha,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem
} from '@mui/material';
import {
  Person,
  Edit,
  Delete,
  AdminPanelSettings,
  Security,
  PersonAdd,
  Search,
  FilterList
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { userApi, CreateUserDto, UpdateUserDto } from '../api/userApi';
import { User, Role } from '../types/user.types';

// Role helper
const getRoleInfo = (roleId: string, roles: Role[] = []) => {
  // Try to find role in roles list first
  const role = roles.find(r => r.id === roleId);
  const roleName = role ? role.name : 'User';

  if (roleName.toLowerCase().includes('admin')) {
    return { label: 'Administrator', color: '#f43f5e', icon: <AdminPanelSettings fontSize="small" /> };
  } else if (roleName.toLowerCase().includes('operator')) {
    return { label: 'Operator', color: '#3b82f6', icon: <Security fontSize="small" /> };
  } else if (roleName.toLowerCase().includes('engineer')) {
    return { label: 'Engineer', color: '#8b5cf6', icon: <Security fontSize="small" /> };
  } else {
    return { label: roleName, color: '#94a3b8', icon: <Person fontSize="small" /> };
  }
};

export const Users: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  // Dialog State
  const [open, setOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    username: '',
    full_name: '',
    password: '',
    role_id: ''
  });
  const [formError, setFormError] = useState<string | null>(null);

  // Queries
  const { data: users = [], isLoading: loadingUsers, error: usersError } = useQuery({
    queryKey: ['users'],
    queryFn: userApi.getUsers
  });

  const { data: roles = [], isLoading: loadingRoles } = useQuery({
    queryKey: ['roles'],
    queryFn: userApi.getRoles
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: userApi.createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      handleClose();
    },
    onError: (err: any) => {
      setFormError(err.response?.data?.detail || 'Failed to create user');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string, data: UpdateUserDto }) => userApi.updateUser(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      handleClose();
    },
    onError: (err: any) => {
      setFormError(err.response?.data?.detail || 'Failed to update user');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: userApi.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    }
  });

  // Handlers
  const handleOpenAdd = () => {
    setEditMode(false);
    setSelectedUser(null);
    setFormData({ username: '', full_name: '', password: '', role_id: roles.length > 0 ? roles[0].id : '' });
    setFormError(null);
    setOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditMode(true);
    setSelectedUser(user);
    setFormData({
      username: user.username,
      full_name: user.full_name,
      password: '', // Password empty on edit unless changed
      role_id: user.role_id
    });
    setFormError(null);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleSubmit = () => {
    if (!formData.username || !formData.full_name || !formData.role_id) {
      setFormError('Please fill in all required fields');
      return;
    }

    if (editMode && selectedUser) {
      const updateData: UpdateUserDto = {
        username: formData.username,
        full_name: formData.full_name,
        role_id: formData.role_id
      };
      if (formData.password) {
        updateData.password = formData.password;
      }
      updateMutation.mutate({ id: selectedUser.id, data: updateData });
    } else {
      if (!formData.password) {
        setFormError('Password is required for new users');
        return;
      }
      createMutation.mutate(formData as CreateUserDto);
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      deleteMutation.mutate(id);
    }
  };

  if (loadingUsers || loadingRoles) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <CircularProgress sx={{ color: '#00E396' }} />
      </Box>
    );
  }

  if (usersError) {
    return (
      <Box p={4} minHeight="100vh" sx={{ background: 'linear-gradient(180deg, #050b14 0%, #0a192f 100%)' }}>
        <Alert severity="error" variant="filled" sx={{ borderRadius: 2 }}>Error loading users.</Alert>
      </Box>
    );
  }

  const filteredUsers = users.filter(user =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.full_name && user.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
              User Management
            </Typography>
            <Typography variant="body1" color="#94a3b8" sx={{ maxWidth: 600 }}>
              Manage system access, roles, and permissions for all users in the RMS platform.
            </Typography>
          </Box>
          <Button
            variant="contained"
            startIcon={<PersonAdd />}
            onClick={handleOpenAdd}
            sx={{
              background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
              color: '#000',
              fontWeight: 700,
              boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
              px: 3,
              py: 1.5,
              borderRadius: 3,
              '&:hover': {
                background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)',
                boxShadow: '0 6px 20px 0 rgba(0, 227, 150, 0.6)',
                transform: 'translateY(-2px)'
              },
              transition: 'all 0.3s ease'
            }}
          >
            Add New User
          </Button>
        </Box>

        {/* Content Panel */}
        <Paper elevation={0} sx={{
          background: 'rgba(30, 41, 59, 0.4)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 4,
          overflow: 'hidden',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2)'
        }}>
          {/* Toolbar */}
          <Box p={3} borderBottom="1px solid rgba(255,255,255,0.1)" display="flex" justifyContent="space-between" alignItems="center">
            <Box display="flex" alignItems="center" bgcolor="rgba(255,255,255,0.05)" borderRadius={2} px={2} py={1} width={300}>
              <Search sx={{ color: '#94a3b8', mr: 1 }} />
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  width: '100%',
                  outline: 'none',
                  fontSize: '0.95rem'
                }}
              />
            </Box>
            <Box>
              <Tooltip title="Filter">
                <IconButton sx={{ color: '#94a3b8', '&:hover': { color: '#00E396', bgcolor: 'rgba(0, 227, 150, 0.1)' } }}>
                  <FilterList />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>

          {/* Table */}
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', fontWeight: 600 } }}>
                <TableCell>User</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Last Active</TableCell>
                <TableCell align="right">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredUsers.map((user) => {
                const roleInfo = getRoleInfo(user.role_id, roles);
                return (
                  <TableRow
                    key={user.id}
                    sx={{
                      '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)', color: '#e2e8f0' },
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.02)' }
                    }}
                  >
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Avatar sx={{ bgcolor: alpha(roleInfo.color, 0.2), color: roleInfo.color, fontWeight: 700 }}>
                          {user.username.substring(0, 2).toUpperCase()}
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle2" color="white" fontWeight={600}>
                            {user.full_name || 'No Name'}
                          </Typography>
                          <Typography variant="caption" color="#94a3b8">
                            @{user.username}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        icon={roleInfo.icon}
                        label={roleInfo.label}
                        size="small"
                        sx={{
                          bgcolor: alpha(roleInfo.color, 0.15),
                          color: roleInfo.color,
                          border: `1px solid ${alpha(roleInfo.color, 0.3)}`,
                          fontWeight: 600,
                          '& .MuiChip-icon': { color: 'inherit' }
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label="Active"
                        size="small"
                        sx={{
                          bgcolor: 'rgba(16, 185, 129, 0.15)',
                          color: '#10b981',
                          borderRadius: '6px',
                          height: 24
                        }}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" color="#94a3b8">
                        Just now
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Tooltip title="Edit User">
                        <IconButton
                          size="small"
                          onClick={() => handleOpenEdit(user)}
                          sx={{ color: '#3b82f6', mr: 1, '&:hover': { bgcolor: 'rgba(59, 130, 246, 0.1)' } }}
                        >
                          <Edit fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Delete User">
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(user.id)}
                          sx={{ color: '#ef4444', '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.1)' } }}
                        >
                          <Delete fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredUsers.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} align="center" sx={{ py: 8, borderBottom: 'none' }}>
                    <Typography variant="h6" color="#64748b" gutterBottom>
                      No users found
                    </Typography>
                    <Typography variant="body2" color="#475569">
                      Try adjusting your search terms
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Paper>

        {/* Create/Edit User Dialog */}
        <Dialog
          open={open}
          onClose={handleClose}
          PaperProps={{
            sx: {
              background: 'rgba(30, 41, 59, 0.95)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: 4,
              minWidth: 400
            }
          }}
        >
          <DialogTitle sx={{ color: 'white', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            {editMode ? 'Edit User' : 'Create New User'}
          </DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {formError && (
              <Alert severity="error" sx={{ mb: 2 }}>{formError}</Alert>
            )}
            <Box component="form" sx={{ mt: 1 }}>
              <TextField
                fullWidth
                label="Username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                margin="normal"
                InputProps={{
                  sx: { color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
              />
              <TextField
                fullWidth
                label="Full Name"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                margin="normal"
                InputProps={{
                  sx: { color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
              />
              <TextField
                fullWidth
                select
                label="Role"
                value={formData.role_id}
                onChange={(e) => setFormData({ ...formData, role_id: e.target.value })}
                margin="normal"
                InputProps={{
                  sx: { color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
              >
                {roles.map((role) => (
                  <MenuItem key={role.id} value={role.id}>
                    {role.name}
                  </MenuItem>
                ))}
              </TextField>
              <TextField
                fullWidth
                label={editMode ? "Password (Leave blank to keep current)" : "Password"}
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                margin="normal"
                InputProps={{
                  sx: { color: 'white', '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.2)' } }
                }}
                InputLabelProps={{ sx: { color: '#94a3b8' } }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <Button onClick={handleClose} sx={{ color: '#94a3b8' }}>Cancel</Button>
            <Button
              onClick={handleSubmit}
              variant="contained"
              disabled={createMutation.isPending || updateMutation.isPending}
              sx={{
                background: 'linear-gradient(45deg, #00E396 30%, #00b87a 90%)',
                color: '#000',
                fontWeight: 700,
                boxShadow: '0 4px 14px 0 rgba(0, 227, 150, 0.4)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #00b87a 30%, #009160 90%)',
                }
              }}
            >
              {editMode ? 'Update User' : 'Create User'}
            </Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  );
};
