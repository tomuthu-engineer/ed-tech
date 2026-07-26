import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../../theme';
import { easing, duration } from '../../theme/motion';

type LinearProps = {
  progress: number; // 0..1
  height?: number;
  color?: string;
  trackColor?: string;
};

export function LinearProgress({ progress, height = 8, color, trackColor }: LinearProps) {
  const theme = useTheme();
  const width = useSharedValue(0);
  const clamped = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    width.value = withTiming(clamped, { duration: duration.slow, easing: easing.standard });
  }, [clamped, width]);

  const style = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      style={[
        styles.track,
        { height, borderRadius: height / 2, backgroundColor: trackColor ?? theme.colors.surfaceContainerHigh },
      ]}
    >
      <Animated.View
        style={[styles.fill, style, { height, borderRadius: height / 2, backgroundColor: color ?? theme.colors.primary }]}
      />
    </View>
  );
}

type CircularProps = {
  progress: number; // 0..1
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function CircularProgress({ progress, size = 56, strokeWidth = 6, color, trackColor }: CircularProps) {
  const theme = useTheme();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const animatedProgress = useSharedValue(0);
  const clamped = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    animatedProgress.value = withTiming(clamped, { duration: duration.slow, easing: easing.standard });
  }, [clamped, animatedProgress]);

  const circleProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animatedProgress.value),
  }));

  return (
    <Svg width={size} height={size}>
      <Circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={trackColor ?? theme.colors.surfaceContainerHigh}
        strokeWidth={strokeWidth}
        fill="none"
      />
      <AnimatedCircle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke={color ?? theme.colors.primary}
        strokeWidth={strokeWidth}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={circumference}
        animatedProps={circleProps}
        rotation={-90}
        origin={`${size / 2}, ${size / 2}`}
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: {},
});
