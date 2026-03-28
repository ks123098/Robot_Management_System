import { useQuery } from '@tanstack/react-query';
import { mapApi, Waypoint, Zone, MapLayout } from '../api/mapApi';

export const useWaypoints = () => {
  return useQuery<Waypoint[]>({
    queryKey: ['waypoints'],
    queryFn: mapApi.getWaypoints,
    refetchInterval: 10000, // Refetch every 10 seconds
  });
};

export const useZones = () => {
  return useQuery<Zone[]>({
    queryKey: ['zones'],
    queryFn: mapApi.getZones,
    refetchInterval: 10000,
  });
};

export const useMapLayouts = () => {
  return useQuery<MapLayout[]>({
    queryKey: ['mapLayouts'],
    queryFn: mapApi.getMapLayouts,
  });
};
