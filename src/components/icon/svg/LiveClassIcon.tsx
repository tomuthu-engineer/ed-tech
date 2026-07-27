import React from 'react';
import Svg, { Circle, Path } from 'react-native-svg';

type Props = {
  size?: number;
  color?: string;
};

/**
 * Custom Live Class icon – Live radio tower signal with broadcasting waves.
 */
export function LiveClassIcon({ size = 24, color = '#000' }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="12" r="3" fill={color} />
      <Path
        d="M16.24 7.76C17.4116 8.93172 18.0694 10.5208 18.0694 12C18.0694 13.4792 17.4116 15.0683 16.24 16.24"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M7.76 16.24C6.58836 15.0683 5.93058 13.4792 5.93058 12C5.93058 10.5208 6.58836 8.93172 7.76 7.76"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M19.07 4.93C20.9447 6.80528 21.998 9.34836 21.998 12C21.998 14.6516 20.9447 17.1947 19.07 19.07"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Path
        d="M4.93 19.07C3.05528 17.1947 2.00195 14.6516 2.00195 12C2.00195 9.34836 3.05528 6.80528 4.93 4.93"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
      />
    </Svg>
  );
}
