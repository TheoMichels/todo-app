import { useEffect, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { Priority, Todo } from "../types/todo";
import { createThemedStyles } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";

type Props = {
  todo: Todo;
  onChange: (patch: Partial<Pick<Todo, "title" | "priority">>) => void;
  onClose: () => void;
};

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: "standard", label: "Standard" },
  { value: "urgent", label: "Urgent" },
];

export function TaskDetailPanel({ todo, onChange, onClose }: Props) {
  const { mode } = useTheme();
  const styles = themedStyles[mode];
  const [title, setTitle] = useState(todo.title);

  useEffect(() => {
    setTitle(todo.title);
  }, [todo.id]);

  const commitTitle = () => {
    if (title.trim()) onChange({ title });
    else setTitle(todo.title);
  };

  return (
    <View style={styles.panel} testID="task-detail-panel">
      <View style={styles.headerRow}>
        <Text style={styles.headerLabel}>Détails de la tâche</Text>
        <Pressable onPress={onClose} hitSlop={8}>
          <Text style={styles.close}>✕</Text>
        </Pressable>
      </View>

      <ScrollView
        style={styles.fieldsScroll}
        contentContainerStyle={styles.fieldsContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.fieldLabel}>Titre</Text>
        <TextInput
          style={styles.titleInput}
          value={title}
          onChangeText={setTitle}
          onBlur={commitTitle}
          onSubmitEditing={commitTitle}
        />

        <Text style={styles.fieldLabel}>Priorité</Text>
        <View style={styles.priorityRow}>
          {PRIORITIES.map(({ value, label }) => {
            const selected = todo.priority === value;
            return (
              <Pressable
                key={value}
                style={[
                  styles.priorityPill,
                  selected &&
                    (value === "urgent"
                      ? styles.priorityPillUrgent
                      : styles.priorityPillSelected),
                ]}
                onPress={() => onChange({ priority: value })}
              >
                <Text
                  style={[
                    styles.priorityText,
                    selected && styles.priorityTextSelected,
                  ]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>

</ScrollView>
    </View>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  fieldsScroll: {
    marginHorizontal: -24,
  },
  fieldsContent: {
    paddingHorizontal: 24,
  },
  panel: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: colors.overlayPanel,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    boxShadow: colors.panelShadow,
    elevation: 16,
    ...({ backdropFilter: "blur(32px)" } as any),
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
    letterSpacing: -0.1,
  },
  close: {
    fontSize: 16,
    color: colors.textMuted,
    paddingHorizontal: 4,
  },
  fieldLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.textSecondary,
    textTransform: "uppercase",
    marginBottom: 8,
    marginTop: 16,
    letterSpacing: 0.2,
  },
  titleInput: {
    fontSize: 15,
    fontWeight: "400",
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  priorityRow: {
    flexDirection: "row",
    gap: 12,
  },
  priorityPill: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  priorityPillSelected: {
    backgroundColor: colors.action,
    borderColor: colors.action,
  },
  priorityPillUrgent: {
    backgroundColor: colors.dangerAction,
    borderColor: colors.dangerAction,
  },
  priorityText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  priorityTextSelected: {
    color: colors.textOnBrand,
  },




}));
