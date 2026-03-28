import { useQuery } from '@tanstack/react-query';
import { robotApi } from '../api/robotApi';
import { POLLING_INTERVAL } from '../utils/constants';

export const useRobots = () => {
  return useQuery({
    queryKey: ['robots'],
    queryFn: robotApi.getAllRobots,
    refetchInterval: POLLING_INTERVAL,
  });
};

export const useRobot = (robotId: string) => {
  return useQuery({
    queryKey: ['robot', robotId],
    queryFn: () => robotApi.getRobot(robotId),
    enabled: !!robotId,
    refetchInterval: POLLING_INTERVAL,
  });
};

export const useRobotTelemetry = (robotId: string) => {
  return useQuery({
    queryKey: ['robot-telemetry', robotId],
    queryFn: () => robotApi.getRobotTelemetry(robotId),
    enabled: !!robotId,
    refetchInterval: POLLING_INTERVAL,
  });
};
