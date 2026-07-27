import React from 'react';
import Svg, { Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

/**
 * Custom Saved icon – Bookmark badge with star accent.
 */
export function SavedIcon({ size = 24, color = '#000' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M19 21L12 16L5 21V5C5 4.46957 5.21071 3.96086 5.58579 3.58579C5.96086 3.21071 6.46957 3 7 3H17C17.5304 3 18.0391 3.21071 18.4142 3.58579C18.7893 3.96086 19 4.46957 19 5V21Z"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M12 7L13.1225 9.27457L15.6327 9.63932L13.8164 11.4094L14.2451 13.9107L12 12.73L9.7549 13.9107L10.1836 11.4094L8.36729 9.63932L10.8775 9.27457L12 7Z"
        fill={color}
      />
    </Svg>
  );
}
