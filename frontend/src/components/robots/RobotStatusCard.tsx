import React from 'react';
import { Card, CardContent, Typography, Box, Chip, LinearProgress } from '@mui/material';
import { Robot } from '../../types/robot.types';
import { ROBOT_STATUS_COLORS, getBatteryColor } from '../../utils/constants';
import { formatBattery } from '../../utils/formatters';

interface RobotStatusCardProps {
  robot: Robot;
  onClick?: () => void;
}

export const RobotStatusCard: React.FC<RobotStatusCardProps> = ({ robot, onClick }) => {
  return (
    <Card 
      sx={{ 
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { boxShadow: 3 } : {},
        height: '100%'
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" component="div">
            {robot.name}
          </Typography>
          <Chip 
            label={robot.current_status}
            size="small"
            sx={{ 
              backgroundColor: ROBOT_STATUS_COLORS[robot.current_status],
              color: 'white'
            }}
          />
        </Box>
        
        <Box mb={1}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Batarya Seviyesi
          </Typography>
          <Box display="flex" alignItems="center" gap={1}>
            <LinearProgress 
              variant="determinate" 
              value={robot.battery_level} 
              sx={{ 
                flexGrow: 1, 
                height: 8, 
                borderRadius: 1,
                backgroundColor: 'rgba(0,0,0,0.1)',
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getBatteryColor(robot.battery_level)
                }
              }}
            />
            <Typography variant="body2" fontWeight="bold">
              {formatBattery(robot.battery_level)}
            </Typography>
          </Box>
        </Box>

        {robot.current_mission_id && (
          <Typography variant="body2" color="primary" mt={1}>
            🎯 Görev: {robot.current_mission_id.substring(0, 12)}...
          </Typography>
        )}
      </CardContent>
    </Card>
  );
};
