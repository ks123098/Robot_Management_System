import React, { createContext, useContext, useState, useEffect } from 'react';
import { Robot, RobotStatus } from '../types/robot.types';

interface RobotContextType {
    customRobots: Robot[];
    addRobot: (robot: Robot) => void;
    updateRobot: (id: string, updates: Partial<Robot>) => void;
    deleteRobot: (id: string) => void;
    clearAllCustomRobots: () => void;
}

const RobotContext = createContext<RobotContextType | undefined>(undefined);

export const RobotProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [customRobots, setCustomRobots] = useState<Robot[]>([]);

    // Load from localStorage on mount
    useEffect(() => {
        const savedRobots = localStorage.getItem('perka_custom_robots');
        if (savedRobots) {
            try {
                setCustomRobots(JSON.parse(savedRobots));
            } catch (e) {
                console.error('Failed to parse custom robots', e);
            }
        }
    }, []);

    // Save to localStorage when updated
    useEffect(() => {
        localStorage.setItem('perka_custom_robots', JSON.stringify(customRobots));
    }, [customRobots]);

    const addRobot = (robot: Robot) => {
        setCustomRobots((prev) => [...prev, robot]);
    };

    const updateRobot = (id: string, updates: Partial<Robot>) => {
        setCustomRobots((prev) =>
            prev.map((r) => (r.id === id ? { ...r, ...updates } : r))
        );
    };

    const deleteRobot = (id: string) => {
        setCustomRobots((prev) => prev.filter((r) => r.id !== id));
    };

    const clearAllCustomRobots = () => {
        setCustomRobots([]);
    };

    return (
        <RobotContext.Provider value={{ customRobots, addRobot, updateRobot, deleteRobot, clearAllCustomRobots }}>
            {children}
        </RobotContext.Provider>
    );
};

export const useRobotContext = () => {
    const context = useContext(RobotContext);
    if (context === undefined) {
        throw new Error('useRobotContext must be used within a RobotProvider');
    }
    return context;
};
