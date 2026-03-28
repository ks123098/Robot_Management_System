import React, { createContext, useContext, useState, ReactNode } from 'react';

interface Waypoint {
    id: string;
    x: number;
    y: number;
}

interface WaypointContextType {
    customWaypoints: Waypoint[];
    addWaypoint: (waypoint: Waypoint) => void;
    updateWaypoint: (id: string, waypoint: Waypoint) => void;
    deleteWaypoint: (id: string) => void;
    clearWaypoints: () => void;
}

const WaypointContext = createContext<WaypointContextType | undefined>(undefined);

export const WaypointProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [customWaypoints, setCustomWaypoints] = useState<Waypoint[]>([]);

    const addWaypoint = (waypoint: Waypoint) => {
        setCustomWaypoints(prev => [...prev, waypoint]);
    };

    const updateWaypoint = (id: string, waypoint: Waypoint) => {
        setCustomWaypoints(prev =>
            prev.map(wp => wp.id === id ? waypoint : wp)
        );
    };

    const deleteWaypoint = (id: string) => {
        setCustomWaypoints(prev => prev.filter(wp => wp.id !== id));
    };

    const clearWaypoints = () => {
        setCustomWaypoints([]);
    };

    return (
        <WaypointContext.Provider
            value={{
                customWaypoints,
                addWaypoint,
                updateWaypoint,
                deleteWaypoint,
                clearWaypoints
            }}
        >
            {children}
        </WaypointContext.Provider>
    );
};

export const useCustomWaypoints = () => {
    const context = useContext(WaypointContext);
    if (!context) {
        throw new Error('useCustomWaypoints must be used within WaypointProvider');
    }
    return context;
};
