import React from 'react';
import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
  filled?: boolean;
};

/**
 * Custom Home icon – a modern house silhouette with chimney accent.
 * Supports outlined (default) and filled variants.
 */
export function HomeIcon({ size = 24, color = '#000', filled = false }: Props) {
  if (filled) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
        <Path
          d="M12.71 2.29a1 1 0 0 0-1.42 0l-9 9a1 1 0 0 0 .33 1.64A1 1 0 0 0 3 13h1v7a2 2 0 0 0 2 2h4v-5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v5h4a2 2 0 0 0 2-2v-7h1a1 1 0 0 0 .71-1.71l-9-9Z"
          fill={color}
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12L5 10M5 10L12 3L19 10M5 10V20C5 20.5523 5.44772 21 6 21H9M19 10L21 12M19 10V20C19 20.5523 18.5523 21 18 21H15M9 21C9.55228 21 10 20.5523 10 20V16C10 15.4477 10.4477 15 11 15H13C13.5523 15 14 15.4477 14 16V20C14 20.5523 14.4477 21 15 21M9 21H15"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
