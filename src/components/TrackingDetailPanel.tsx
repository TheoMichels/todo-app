import { createElement, useEffect, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { TrackingPoint } from "../types/trackingPoint";
import { createThemedStyles } from "../theme/colors";
import { useTheme } from "../theme/ThemeProvider";

import { CalendarPicker } from "./CalendarPicker";

type Props = {
  point: TrackingPoint;
  onChange: (
    patch: Partial<Pick<TrackingPoint, "title" | "status" | "nextStep" | "dueDate">>
  ) => void;
  onClose: () => void;
};

export function TrackingDetailPanel({ point, onChange, onClose }: Props) {
  const { mode } = useTheme();
  const styles = themedStyles[mode];
  const [title, setTitle] = useState(point.title);
  const [status, setStatus] = useState(point.status);
  const [nextStep, setNextStep] = useState(point.nextStep);
  const [dueDate, setDueDate] = useState(point.dueDate || "");
  const [showCalendar, setShowCalendar] = useState(false);

  useEffect(() => {
    setTitle(point.title);
    setStatus(point.status);
    setNextStep(point.nextStep);
    setDueDate(point.dueDate || "");
  }, [point.id, point.title, point.status, point.nextStep, point.dueDate]);

  const commitTitle = () => {
    if (title.trim()) onChange({ title });
    else setTitle(point.title);
  };

  return (
    <View style={styles.panel}>
      <View style={styles.headerRow}>
        <Text style={styles.headerLabel}>Détails du point de suivi</Text>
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

        <Text style={styles.fieldLabel}>Statut actuel</Text>
        <TextInput
          style={styles.textArea}
          value={status}
          onChangeText={setStatus}
          onBlur={() => onChange({ status })}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.fieldLabel}>Next step</Text>
        <TextInput
          style={styles.textArea}
          value={nextStep}
          onChangeText={setNextStep}
          onBlur={() => onChange({ nextStep })}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.fieldLabel}>Échéance</Text>
        <Pressable 
          style={[styles.dateButton, { cursor: 'pointer' } as any]} 
          onPress={() => setShowCalendar(!showCalendar)}
        >
          <Text style={[styles.dateButtonText, !dueDate && styles.dateButtonTextEmpty]}>
            📅 {dueDate || "Sélectionner une date"}
          </Text>
        </Pressable>
        {showCalendar && (
          <CalendarPicker 
            value={dueDate} 
            onChange={(val) => {
              setDueDate(val);
              onChange({ dueDate: val || undefined });
              setShowCalendar(false);
            }} 
          />
        )}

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
  textArea: {
    fontSize: 15,
    color: colors.textPrimary,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 100,
    textAlignVertical: "top",
    lineHeight: 22,
  },
  dateButton: {
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  dateButtonText: {
    fontSize: 15,
    color: colors.textPrimary,
  },
  dateButtonTextEmpty: {
    color: colors.textMuted,
  },
}));
