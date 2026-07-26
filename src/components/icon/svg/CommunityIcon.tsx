import React from 'react';
import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  filled?: boolean;
};

/**
 * Custom Community icon – Instagram Direct / Paper Plane style.
 * Supports outlined (default) and filled variants.
 */
export function CommunityIcon({ size = 24, color = '#000', filled = false }: Props) {
  if (filled) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M22 2L15 22L11 13L2 9L22 2Z"
          fill={color}
        />
        <Path
          d="M11 13L22 2"
          stroke="#000"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
