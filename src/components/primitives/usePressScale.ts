import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { springs } from '../../theme/motion';

/** Shared micro-interaction: scale + slight opacity dip on press, spring back on release. */
export function usePressScale(scaleTo = 0.96) {
  const scale = useSharedValue(1);

  const onPressIn = () => {
    scale.value = withSpring(scaleTo, springs.snappy);
  };
  const onPressOut = () => {
    scale.value = withSpring(1, springs.snappy);
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return { style, onPressIn, onPressOut };
}
