import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { createThemedStyles } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";
import { cursorPointer } from "../theme/webCursor";

type Props = {
  onSave: (title: string, description: string) => Promise<void>;
};

export function NewNoteForm({ onSave }: Props) {
  const { mode, colors } = useTheme();
  const styles = themedStyles[mode];
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const reset = () => {
    setTitle("");
    setDescription("");
    setIsAdding(false);
  };

  const handleSave = async () => {
    if (!title.trim()) return;
    try {
      await onSave(title, description);
      reset();
    } catch {
      // Surfaced by the parent's error banner; keep the form open and filled.
    }
  };

  if (!isAdding) {
    return (
      <Pressable style={[styles.trigger, isMobile && styles.triggerMobile, cursorPointer]} onPress={() => setIsAdding(true)}>
        <Text style={styles.triggerText}>+ Nouvelle note</Text>
      </Pressable>
    );
  }

  return (
    <View style={[styles.card, isMobile && styles.cardMobile]}>
      <TextInput
        style={styles.titleInput}
        placeholder="Titre"
        placeholderTextColor={colors.textMuted}
        value={title}
        onChangeText={setTitle}
        autoFocus
      />
      <TextInput
        style={styles.descriptionInput}
        placeholder="Description"
        placeholderTextColor={colors.textMuted}
        value={description}
        onChangeText={setDescription}
        multiline
        numberOfLines={4}
      />
      <View style={styles.actions}>
        <Pressable style={cursorPointer} onPress={reset}>
          <Text style={styles.cancelText}>Annuler</Text>
        </Pressable>
        <Pressable style={[styles.saveButton, cursorPointer]} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Sauvegarder</Text>
        </Pressable>
      </View>
    </View>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  trigger: {
    width: 240,
    borderWidth: 1,
    borderColor: colors.fieldBorder,
    borderStyle: "dashed",
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  triggerText: {
    fontSize: 14,
    fontWeight: "500",
    color: colors.textMuted,
  },
  triggerMobile: {
    width: "100%",
  },
  card: {
    width: 240,
    borderWidth: 1,
    borderColor: colors.accent,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
  },
  cardMobile: {
    width: "100%",
  },
  titleInput: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.overlayPanel,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  descriptionInput: {
    fontSize: 14,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.fieldBorder,
    backgroundColor: colors.overlayPanel,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 80,
    textAlignVertical: "top",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 16,
    marginTop: 16,
  },
  cancelText: {
    fontSize: 15,
    color: colors.textMuted,
    fontWeight: "500",
  },
  saveButton: {
    backgroundColor: colors.action,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  saveButtonText: {
    color: colors.textOnBrand,
    fontWeight: "600",
    fontSize: 14,
  },
}));
