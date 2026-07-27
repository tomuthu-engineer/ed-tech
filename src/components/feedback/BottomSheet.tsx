import React, { forwardRef, useCallback, useMemo } from 'react';
import GorhomBottomSheet, {
  BottomSheetBackdrop,
  BottomSheetView,
  type BottomSheetBackdropProps,
  type BottomSheetProps as GorhomBottomSheetProps,
} from '@gorhom/bottom-sheet';
import { StyleSheet } from 'react-native';
import { useTheme } from '../../theme';

type AppBottomSheetProps = Partial<GorhomBottomSheetProps> & {
  children: React.ReactNode;
  snapPoints?: (string | number)[];
};

/** Themed wrapper around @gorhom/bottom-sheet — the app's canonical bottom sheet surface. */
export const AppBottomSheet = forwardRef<GorhomBottomSheet, AppBottomSheetProps>(
  ({ children, snapPoints, ...rest }, ref) => {
    const theme = useTheme();
    const points = useMemo(() => snapPoints ?? ['40%', '85%'], [snapPoints]);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop {...props} appearsOnIndex={0} disappearsOnIndex={-1} opacity={0.5} pressBehavior="close" />
      ),
      [],
    );

    return (
      <GorhomBottomSheet
        ref={ref}
        index={-1}
        snapPoints={points}
        enablePanDownToClose
        keyboardBehavior="interactive"
        keyboardBlurBehavior="restore"
        android_keyboardInputMode="adjustResize"
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: theme.colors.surfaceContainerHigh, borderRadius: theme.radius.xxl }}
        handleIndicatorStyle={{ backgroundColor: theme.colors.outline, width: 36 }}
        {...rest}
      >
        <BottomSheetView style={[styles.content, { paddingHorizontal: theme.screenPadding }]}>{children}</BottomSheetView>
      </GorhomBottomSheet>
    );
  },
);

AppBottomSheet.displayName = 'AppBottomSheet';

const styles = StyleSheet.create({
  content: { flex: 1, paddingBottom: 24 },
});
