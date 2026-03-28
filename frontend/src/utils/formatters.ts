import { format } from 'date-fns';

export const formatDate = (date: string | Date): string => {
  return format(new Date(date), 'dd/MM/yyyy HH:mm');
};

export const formatBattery = (level: number): string => {
  return `${level.toFixed(1)}%`;
};

export const formatDistance = (meters: number): string => {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${meters.toFixed(2)} m`;
};

export const formatSpeed = (metersPerSecond: number): string => {
  return `${metersPerSecond.toFixed(2)} m/s`;
};
