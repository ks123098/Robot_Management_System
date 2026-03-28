import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Container,
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { navigationApi } from '../api/navigationApi';
import { NavigationRoute } from '../types/navigation.types';

export const RoutesPage: React.FC = () => {
  const { data: routes, isLoading, error } = useQuery<NavigationRoute[]>({
    queryKey: ['routes'],
    queryFn: navigationApi.getAllRoutes,
  });

  if (isLoading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container>
        <Alert severity="error">Rotalar yüklenemedi.</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" gutterBottom>
          Navigasyon Rotaları
        </Typography>
        <Button variant="contained" startIcon={<AddIcon />}>
          Yeni Rota Ekle
        </Button>
      </Box>
      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Rota Adı</TableCell>
                <TableCell>Açıklama</TableCell>
                <TableCell align="right">Adım Sayısı</TableCell>
                <TableCell align="right">Uzunluk (m)</TableCell>
                <TableCell>Oluşturulma</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {routes?.map((route) => (
                <TableRow key={route.id}>
                  <TableCell>{route.name}</TableCell>
                  <TableCell>{route.description}</TableCell>
                  <TableCell align="right">{route.waypoints.length}</TableCell>
                  <TableCell align="right">{route.length_meters.toFixed(1)}</TableCell>
                  <TableCell>{new Date(route.created_at).toLocaleDateString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Container>
  );
};
