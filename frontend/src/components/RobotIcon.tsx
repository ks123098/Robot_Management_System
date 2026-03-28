import React from 'react';
import { SvgIcon, SvgIconProps } from '@mui/material';

/**
 * Senin "Smart Toy" dediğin, logodaki o karizmatik bumpy robot kafası.
 */
export const CustomRobotIcon: React.FC<SvgIconProps> = (props) => {
    return (
        <SvgIcon {...props} viewBox="0 0 24 24">
            {/* Kafa yapısı: 3 üstte, 2 yanda çıkıntılı bumpy kafa */}
            <path
                d="M12,2c1.1,0,2.1,0.4,2.8,1.2C15.6,2.5,16.8,2,18,2c2.2,0,4,1.8,4,4c0,1.2-0.5,2.4-1.2,3.2 c0.8,0.7,1.2,1.8,1.2,2.8c0,2.2-1.8,4-4,4c-1.2,0-2.4-0.5-3.2-1.2c-0.7,0.8-1.8,1.2-2.8,1.2s-2.1-0.4-2.8-1.2 c-0.7,0.8-1.9,1.2-3.2,1.2c-2.2,0-4-1.8-4-4c0-1.1,0.4-2.1,1.2-2.8C2.5,10.4,2,9.2,2,8c0-2.2,1.8-4,4-4c1.2,0,2.4,0.5,3.2,1.2 C9.9,2.4,10.9,2,12,2z"
                fill="currentColor"
            />
            {/* Gözler */}
            <circle cx="8.5" cy="10" r="1.3" fill="#000" />
            <circle cx="15.5" cy="10" r="1.3" fill="#000" />
            {/* Ağız */}
            <rect x="9" y="13.5" width="6" height="1.5" rx="0.75" fill="#000" opacity="0.8" />
        </SvgIcon>
    );
};
