import { Pressable, StyleSheet, Text, View } from "react-native";
import { createThemedStyles } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import { cursorPointer } from "../theme/webCursor";

type Props = {
  message: string;
  onDismiss: () => void;
};

export function ErrorBanner({ message, onDismiss }: Props) {
  const { mode } = useTheme();
  const styles = themedStyles[mode];
  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
      <Pressable style={cursorPointer} onPress={onDismiss} hitSlop={8}>
        <Text style={styles.close}>✕</Text>
      </Pressable>
    </View>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    backgroundColor: colors.errorBackground,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 16,
  },
  text: {
    color: colors.textPrimary,
    fontSize: 13.5,
    flex: 1,
  },
  close: {
    color: colors.danger,
    fontWeight: "700",
  },
}));
