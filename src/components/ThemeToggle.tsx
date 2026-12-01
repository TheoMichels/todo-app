import type { KeyboardEvent } from "react";
import { Platform, Pressable, StyleSheet, type PressableStateCallbackType } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import { createThemedStyles, radius } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import { cursorPointer } from "../theme/webCursor";

type ThemePressState = PressableStateCallbackType & { hovered?: boolean; focused?: boolean };

export function ThemeToggle() {
  const { colors, mode, toggleTheme } = useTheme();
  const styles = themedStyles[mode];
  const isDark = mode === "dark";
  // React Native Web handles Enter on switches, while Space is reserved for its buttons.
  const webKeyboard = Platform.OS === "web" ? {
    onKeyDown(event: KeyboardEvent) {
      if (event.key === " ") {
        event.preventDefault();
        if (!event.repeat) toggleTheme();
      }
    },
  } : {};

  return (
    <Pressable
      testID="theme-toggle"
      accessibilityRole="switch"
      accessibilityLabel="Thème sombre"
      aria-checked={isDark}
      onPress={toggleTheme}
      {...webKeyboard}
      style={({ pressed, hovered, focused }: ThemePressState) => [
        styles.button,
        cursorPointer,
        (pressed || hovered || focused) && styles.highlighted,
      ]}
    >
      <Svg
        width={21}
        height={21}
        viewBox="0 0 24 24"
        fill="none"
        stroke={colors.textPrimary}
        strokeWidth={1.7}
        strokeLinecap="round"
        strokeLinejoin="round"
        accessible={false}
      >
        {isDark ? (
          <>
            <Circle cx={12} cy={12} r={4} />
            <Path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
          </>
        ) : (
          <Path d="M20.9 13.35A9 9 0 0 1 10.65 3.1a9 9 0 1 0 10.25 10.25Z" />
        )}
      </Svg>
    </Pressable>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderRadius: radius.sm,
    borderColor: colors.badgeBorder,
    backgroundColor: colors.panel,
  },
  highlighted: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
}));
