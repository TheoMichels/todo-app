import { Pressable, StyleSheet, Text, View } from "react-native";
import { createThemedStyles } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import { cursorPointer } from "../theme/webCursor";

type Props = {
  message: string;
  onRetry: () => void;
};

export function ErrorState({ message, onRetry }: Props) {
  const { mode } = useTheme();
  const styles = themedStyles[mode];
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Pressable style={[styles.retryButton, cursorPointer]} onPress={onRetry}>
        <Text style={styles.retryText}>Réessayer</Text>
      </Pressable>
    </View>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  container: {
    alignItems: "center",
    marginTop: 40,
    gap: 16,
  },
  message: {
    color: colors.textMuted,
    textAlign: "center",
    fontSize: 14,
    maxWidth: 320,
  },
  retryButton: {
    backgroundColor: colors.action,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  retryText: {
    color: colors.textOnBrand,
    fontWeight: "600",
  },
}));
