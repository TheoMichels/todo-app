import { useCallback, useEffect, useRef, useState } from "react";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import DraggableFlatList, { RenderItemParams, ScaleDecorator } from "react-native-draggable-flatlist";
import {
  ActivityIndicator,
  Animated,
  Easing,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { isLocalMode } from "./src/config/storageMode";
import { useAuth } from "./src/hooks/useAuth";
import { AuthScreen } from "./src/components/AuthScreen";
import { pullFromCloud } from "./src/services/syncService";
import { useTodos } from "./src/hooks/useTodos";
import { useSections } from "./src/hooks/useSections";
import { useTrackingPoints } from "./src/hooks/useTrackingPoints";
import { useNotes } from "./src/hooks/useNotes";
import { TodoItem } from "./src/components/TodoItem";
import { Sidebar } from "./src/components/Sidebar";
import { TaskDetailPanel } from "./src/components/TaskDetailPanel";
import { NewTaskForm } from "./src/components/NewTaskForm";
import { TrackingPointCard } from "./src/components/TrackingPointCard";
import { NewTrackingPointForm } from "./src/components/NewTrackingPointForm";
import { TrackingDetailPanel } from "./src/components/TrackingDetailPanel";
import { NoteCard } from "./src/components/NoteCard";
import { NewNoteForm } from "./src/components/NewNoteForm";
import { ErrorState } from "./src/components/ErrorState";
import { ErrorBanner } from "./src/components/ErrorBanner";
import { SectionPicker } from "./src/components/SectionPicker";
import { Header } from "./src/components/Header";
import { ThemeToggle } from "./src/components/ThemeToggle";
import { createThemedStyles, sectionBadgeColorsById, shadows } from "./src/theme/colors";
import { ThemeProvider, useTheme } from "./src/theme/ThemeProvider";
import { cursorPointer } from "./src/theme/webCursor";
import { ALL_SECTION_ID, NOTES_SECTION_ID, TRASH_SECTION_ID } from "./src/types/section";

// Matches Sidebar's own width (200) + marginRight (12).
const SIDEBAR_TOTAL_WIDTH = 212;
const PAGE_PADDING = 12;
const HEADER_BOTTOM = PAGE_PADDING + 48 + 16;

function sessionKeyFromAccessToken(token?: string, fallback?: string): string | null {
  const payload = token?.split(".")[1];
  if (payload) {
    try {
      const encoded = payload.replace(/-/g, "+").replace(/_/g, "/");
      const padded = encoded.padEnd(Math.ceil(encoded.length / 4) * 4, "=");
      const claims = JSON.parse(atob(padded)) as { session_id?: unknown };
      if (typeof claims.session_id === "string") return claims.session_id;
    } catch {
      // Use the refresh token as a conservative fallback if the JWT cannot be decoded.
    }
  }
  return fallback ?? null;
}

const snapAnimationConfig = {
  damping: 20,
  mass: 0.01,
  stiffness: 1000,
  overshootClamping: true,
  restSpeedThreshold: 10,
  restDisplacementThreshold: 10,
};

function AuthenticatedApp() {
  const { mode, gradient } = useTheme();
  const styles = themedStyles[mode];
  const {
    sections,
    loading: sectionsLoading,
    error: sectionsError,
    retry: retrySections,
    addSection,
    updateSection,
    removeSection,
  } = useSections();
  const [selectedSectionId, setSelectedSectionId] = useState<string>(ALL_SECTION_ID);
  const [taskSectionId, setTaskSectionId] = useState<string>();
  const [trackingSectionId, setTrackingSectionId] = useState<string>();

  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const [mobileActiveTab, setMobileActiveTab] = useState<"tasks" | "tracking">("tasks");

  const {
    todos,
    loading: todosLoading,
    error: todosError,
    retry: retryTodos,
    addTodo,
    toggleTodo,
    updateTodo,
    removeTodo,
    reorderTodos,
    todoCounts,
  } = useTodos(selectedSectionId);
  const [selectedTodoId, setSelectedTodoId] = useState<string>();
  const [sidebarVisible, setSidebarVisible] = useState(true);
  const sidebarAnimDesktop = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!isMobile) {
      Animated.timing(sidebarAnimDesktop, {
        toValue: sidebarVisible ? 1 : 0,
        duration: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }).start();
    }
  }, [sidebarVisible, isMobile, sidebarAnimDesktop]);

  // Ensure sidebar is closed when switching to mobile, or initialized properly.
  useEffect(() => {
    if (isMobile) {
      setSidebarVisible(false);
    } else {
      setSidebarVisible(true);
    }
  }, [isMobile]);

  const {
    points,
    loading: pointsLoading,
    error: pointsError,
    retry: retryPoints,
    addPoint,
    updatePoint,
    removePoint,
    reorderPoints,
  } = useTrackingPoints(selectedSectionId);
  const [selectedPointId, setSelectedPointId] = useState<string>();

  const {
    notes,
    loading: notesLoading,
    error: notesError,
    retry: retryNotes,
    addNote,
    updateNote,
    removeNote,
  } = useNotes();

  const [actionError, setActionError] = useState<string | null>(null);

  const runAction = useCallback(
    async (action: () => Promise<void>, options?: { rethrow?: boolean }) => {
      try {
        setActionError(null);
        await action();
      } catch (e) {
        setActionError(e instanceof Error ? e.message : "Une erreur est survenue.");
        if (options?.rethrow) throw e;
      }
    },
    []
  );

  const handleAddSection = (name: string) =>
    runAction(async () => {
      const section = await addSection(name);
      if (section) setSelectedSectionId(section.id);
    });

  const handleRenameSection = (id: string, name: string) =>
    runAction(() => updateSection(id, name));

  const handleRemoveSection = (id: string) =>
    runAction(async () => {
      await removeSection(id);
      if (selectedSectionId === id) {
        setSelectedSectionId(sections.find(s => s.id !== id)?.id ?? ALL_SECTION_ID);
      }
    });

  const handleAddTodo = (
    title: string,
    options: Parameters<typeof addTodo>[1]
  ) => runAction(() => {
    const target = selectedSectionId === ALL_SECTION_ID ? taskSectionId : selectedSectionId;
    if (!sections.some((section) => section.id === target)) throw new Error("Choisissez une section.");
    return addTodo(title, { ...options, sectionId: target });
  }, { rethrow: true });

  const handleToggle = (id: string) => runAction(() => toggleTodo(id));

  const handleUpdateTodo = (id: string, patch: Parameters<typeof updateTodo>[1]) =>
    runAction(() => updateTodo(id, patch));

  const handleRemove = (id: string) =>
    runAction(async () => {
      await removeTodo(id);
      if (id === selectedTodoId) setSelectedTodoId(undefined);
    });

  const handleAddPoint = (data: Parameters<typeof addPoint>[0]) =>
    runAction(() => {
      const target = selectedSectionId === ALL_SECTION_ID ? trackingSectionId : selectedSectionId;
      if (!sections.some((section) => section.id === target)) throw new Error("Choisissez une section.");
      return addPoint(data, target);
    }, { rethrow: true });

  const handleUpdatePoint = (id: string, patch: Parameters<typeof updatePoint>[1]) =>
    runAction(() => updatePoint(id, patch));

  const handleRemovePoint = (id: string) =>
    runAction(async () => {
      await removePoint(id);
      if (id === selectedPointId) setSelectedPointId(undefined);
    });

  const handleAddNote = (title: string, description: string) =>
    runAction(() => addNote(title, description), { rethrow: true });

  const handleUpdateNote = (id: string, title: string, description: string) =>
    runAction(() => updateNote(id, title, description));

  const handleRemoveNote = (id: string) => runAction(() => removeNote(id));

  const tasksLoading = sectionsLoading || todosLoading;
  const isAllView = selectedSectionId === ALL_SECTION_ID;
  const isTrashView = selectedSectionId === TRASH_SECTION_ID;
  const isNotesView = selectedSectionId === NOTES_SECTION_ID;
  const selectedSection = sections.find((s) => s.id === selectedSectionId);
  const selectedTodo = todos.find((t) => t.id === selectedTodoId);
  const selectedPoint = points.find((p) => p.id === selectedPointId);
  const sectionNameById = Object.fromEntries(
    sections.map((s) => [s.id, s.name])
  );
  const sectionColorById = sectionBadgeColorsById(sections.map((section) => section.id));


  const sidebarElement = (
    <Sidebar
      sections={sections}
      todoCounts={todoCounts}
      selectedId={selectedSectionId}
      isMobile={isMobile}
      onClose={isMobile ? () => setSidebarVisible(false) : undefined}
      onSelect={(id) => {
        setSelectedSectionId(id);
        setSelectedTodoId(undefined);
        if (isMobile) setSidebarVisible(false);
      }}
      onAdd={handleAddSection}
      onRename={handleRenameSection}
      onRemove={handleRemoveSection}
    />
  );

  return (
    <GestureHandlerRootView style={styles.root}>
    <LinearGradient
      colors={gradient.colors}
      locations={gradient.locations}
      start={gradient.start}
      end={gradient.end}
      style={styles.root}
      testID="app-screen"
    >
      <SafeAreaView style={styles.flex}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.stage}>
            {isMobile && sidebarVisible && (
              <>
                <Pressable
                  style={[styles.backdrop, { zIndex: 60 }]}
                  onPress={() => setSidebarVisible(false)}
                />
                <View style={[styles.panelContainer, styles.panelContainerMobile, { zIndex: 61 }]}>
                  {sidebarElement}
                </View>
              </>
            )}
            <View style={styles.pageContent}>
              <Header onToggleSidebar={() => setSidebarVisible((v) => !v)} />

              <View style={styles.layout}>
                {!isMobile && (
                  <Animated.View
                    style={[
                      styles.sidebarWrapper,
                      {
                        width: sidebarAnimDesktop.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0, SIDEBAR_TOTAL_WIDTH],
                        }),
                        opacity: sidebarAnimDesktop,
                        zIndex: 1,
                      },
                    ]}
                  >
                    {sidebarElement}
                  </Animated.View>
                )}

                <View style={styles.mainArea}>
                  {actionError && (
                    <ErrorBanner
                      message={actionError}
                      onDismiss={() => setActionError(null)}
                    />
                  )}

                    {!isNotesView && isMobile && (
                      <View style={styles.mobileTabs}>
                        <Pressable
                          style={[styles.mobileTab, mobileActiveTab === "tasks" && styles.mobileTabActive, cursorPointer]}
                          onPress={() => setMobileActiveTab("tasks")}
                        >
                          <Text style={[styles.mobileTabText, mobileActiveTab === "tasks" && styles.mobileTabTextActive]}>Tâches</Text>
                        </Pressable>
                        <Pressable
                          style={[styles.mobileTab, mobileActiveTab === "tracking" && styles.mobileTabActive, cursorPointer]}
                          onPress={() => setMobileActiveTab("tracking")}
                        >
                          <Text style={[styles.mobileTabText, mobileActiveTab === "tracking" && styles.mobileTabTextActive]}>Points de suivi</Text>
                        </Pressable>
                      </View>
                    )}
                    <View style={[styles.panelsRow, isMobile && { flexDirection: "column" }]}>
                    {isNotesView ? (
                      <View style={styles.content}>
                        <Text style={styles.header}>Notes</Text>

                        {notesError ? (
                          <ErrorState message={notesError} onRetry={retryNotes} />
                        ) : notesLoading ? (
                          <Text style={styles.empty}>Chargement...</Text>
                        ) : (
                          <ScrollView
                            showsVerticalScrollIndicator={false}
                            style={styles.list}
                            contentContainerStyle={styles.listContent}
                          >
                            {notes.length === 0 && (
                              <Text style={styles.empty}>Aucune note pour le moment.</Text>
                            )}
                            <View style={styles.notesGrid}>
                              {notes.map((note) => (
                                <NoteCard
                                  key={note.id}
                                  note={note}
                                  onUpdate={handleUpdateNote}
                                  onRemove={handleRemoveNote}
                                />
                              ))}
                              <NewNoteForm onSave={handleAddNote} />
                            </View>
                          </ScrollView>
                        )}
                      </View>
                    ) : (
                      <>
                        {(!isMobile || mobileActiveTab === "tasks") && (
                          <View style={[styles.content, !isMobile && { flex: 70 }]}>
                            <Text style={styles.header}>
                              {isTrashView ? "Supprimés" : isAllView ? "Tous" : selectedSection?.name ?? "Mes tâches"}
                            </Text>

                            {sectionsError || todosError ? (
                              <ErrorState
                                message={sectionsError ?? todosError ?? ""}
                                onRetry={() => {
                                  retrySections();
                                  retryTodos();
                                }}
                              />
                            ) : (
                              <>
                                {!isTrashView && (sections.length === 0 ? <Text style={styles.empty}>Créez une section pour ajouter des éléments.</Text> : <NewTaskForm onAdd={handleAddTodo} sectionPicker={isAllView ? <SectionPicker kind="task" sections={sections} value={taskSectionId} onChange={setTaskSectionId} /> : undefined} />)}

                                {tasksLoading ? (
                                  <Text style={styles.empty}>Chargement...</Text>
                                ) : todos.length === 0 ? (
                                  <Text style={styles.empty}>
                                    {isTrashView
                                      ? "Aucune tâche terminée."
                                      : "Aucune tâche pour le moment."}
                                  </Text>
                                ) : (
                                  <View style={styles.listWrapper}>
                                    <DraggableFlatList
                                      data={todos}
                                      keyExtractor={(item: any) => item.id}
                                      onDragEnd={({ data }: any) => reorderTodos(data.map((d: any) => d.id))}
                                      animationConfig={snapAnimationConfig}
                                      containerStyle={styles.listContainer}
                                      style={styles.list}
                                      contentContainerStyle={styles.listContent}
                                      renderItem={({ item, drag, isActive }: RenderItemParams<any>) => (
                                        <ScaleDecorator activeScale={1.01}>
                                          <TodoItem
                                            todo={item}
                                            onToggle={handleToggle}
                                            onOpen={setSelectedTodoId}
                                            onRemove={handleRemove}
                                            onRestore={isTrashView ? handleToggle : undefined}
                                            sectionColor={sectionColorById[item.sectionId]}
                                            sectionName={
                                              isTrashView || isAllView ? sectionNameById[item.sectionId] : undefined
                                            }
                                            drag={isAllView ? undefined : drag}
                                            isActive={isActive}
                                          />
                                        </ScaleDecorator>
                                      )}
                                    />
                                  </View>
                                )}
                              </>
                            )}
                          </View>
                        )}

                        {(!isMobile || mobileActiveTab === "tracking") && (
                          <View style={[styles.content, !isMobile && { flex: 30 }]}>
                            <Text style={styles.header}>Points de suivi</Text>

                            {pointsError ? (
                              <ErrorState message={pointsError} onRetry={retryPoints} />
                            ) : pointsLoading ? (
                              <Text style={styles.empty}>Chargement...</Text>
                            ) : isTrashView ? (
                              <Text style={styles.empty}>
                                Aucun point de suivi dans les éléments supprimés.
                              </Text>
                            ) : (
                              <View style={styles.listWrapper}>
                                <DraggableFlatList
                                  data={points}
                                  keyExtractor={(item: any) => item.id}
                                  onDragEnd={({ data }: any) => reorderPoints(data.map((d: any) => d.id))}
                                  animationConfig={snapAnimationConfig}
                                  containerStyle={styles.listContainer}
                                  style={styles.list}
                                  contentContainerStyle={styles.listContent}
                                  ListEmptyComponent={
                                    <Text style={styles.empty}>
                                      Aucun point de suivi pour le moment.
                                    </Text>
                                  }
                                  renderItem={({ item, drag, isActive }: RenderItemParams<any>) => (
                                    <ScaleDecorator activeScale={1.01}>
                                      <TrackingPointCard
                                        point={item}
                                        sectionColor={sectionColorById[item.sectionId]}
                                        sectionName={isAllView ? sectionNameById[item.sectionId] : undefined}
                                        onOpen={setSelectedPointId}
                                        onRemove={handleRemovePoint}
                                        drag={isAllView ? undefined : drag}
                                        isActive={isActive}
                                      />
                                    </ScaleDecorator>
                                  )}
                                  ListFooterComponent={
                                    sections.length > 0 ? <NewTrackingPointForm onSave={handleAddPoint} sectionPicker={isAllView ? <SectionPicker kind="tracking" sections={sections} value={trackingSectionId} onChange={setTrackingSectionId} /> : undefined} /> : <Text style={styles.empty}>Créez une section pour ajouter des éléments.</Text>
                                  }
                                />
                              </View>
                            )}
                          </View>
                        )}
                      </>
                    )}
                    </View>
                </View>
              </View>
            </View>

            {selectedTodo && (
              <>
                <Pressable
                  style={[styles.backdrop, { zIndex: 60 }]}
                  onPress={() => setSelectedTodoId(undefined)}
                />
                <View style={[styles.panelContainer, isMobile && styles.panelContainerMobile, { zIndex: 61 }]}>
                  <TaskDetailPanel
                    todo={selectedTodo}
                    onChange={(patch) => handleUpdateTodo(selectedTodo.id, patch)}
                    onClose={() => setSelectedTodoId(undefined)}
                  />
                </View>
              </>
            )}

            {selectedPoint && (
              <>
                <Pressable
                  style={[styles.backdrop, { zIndex: 60 }]}
                  onPress={() => setSelectedPointId(undefined)}
                />
                <View style={[styles.panelContainer, isMobile && styles.panelContainerMobile, { zIndex: 61 }]}>
                  <TrackingDetailPanel
                    point={selectedPoint}
                    onChange={(patch) => handleUpdatePoint(selectedPoint.id, patch)}
                    onClose={() => setSelectedPointId(undefined)}
                  />
                </View>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
    </GestureHandlerRootView>
  );
}

const themedStyles = createThemedStyles((colors) => StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  stage: {
    flex: 1,
    position: "relative",
  },
  pageContent: {
    flex: 1,
    padding: PAGE_PADDING,
    minHeight: 0,
  },
  layout: {
    flex: 1,
    flexDirection: "row",
    minHeight: 0,
  },
  mainArea: {
    flex: 1,
    flexDirection: "column",
    minHeight: 0,
  },
  sidebarWrapper: {
    overflow: "hidden",
  },
  backdrop: {
    position: "absolute",
    top: HEADER_BOTTOM,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.backdrop,
    ...({ backdropFilter: "blur(4px)" } as any),
  },
  panelContainer: {
    position: "absolute",
    top: HEADER_BOTTOM,
    right: 12,
    bottom: 12,
    width: 320,
    maxWidth: "90%",
  },
  panelsRow: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
    minHeight: 0,
  },
  content: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: colors.panel,
    paddingTop: 20,
    paddingHorizontal: 20,
    paddingBottom: 0,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: "hidden",
    minHeight: 0,
    ...shadows.sm,
    ...({ backdropFilter: "blur(24px)" } as any),
  },
  listWrapper: {
    flex: 1,
    minHeight: 0,
  },
  listContainer: {
    flex: 1,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 20,
  },
  header: {
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
    color: colors.textPrimary,
    letterSpacing: -0.2,
  },
  empty: {
    textAlign: "center",
    color: colors.textMuted,
    marginTop: 40,
  },
  notesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 16,
  },
  mobileTabs: {
    flexDirection: "row",
    marginBottom: 16,
    borderRadius: 16,
    backgroundColor: colors.panel,
    padding: 6,
    ...shadows.sm,
  },
  mobileTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
    borderRadius: 10,
  },
  mobileTabActive: {
    backgroundColor: colors.action,
  },
  mobileTabText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textSecondary,
  },
  mobileTabTextActive: {
    color: colors.textOnBrand,
  },
  panelContainerMobile: {
    top: "20%",
    left: 0,
    right: 0,
    bottom: 0,
    width: "100%",
    maxWidth: "100%",
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    ...shadows.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  cloudPullErrorText: {
    color: colors.textPrimary,
    textAlign: "center",
    maxWidth: 420,
    marginBottom: 16,
  },
  cloudPullRetryButton: {
    backgroundColor: colors.action,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  cloudPullRetryText: {
    color: colors.textOnBrand,
    fontWeight: "600",
  },
  cloudThemeControl: {
    position: "absolute",
    top: PAGE_PADDING,
    right: PAGE_PADDING,
  },
}));

function AppContent(): React.JSX.Element {
  const { mode, colors, gradient } = useTheme();
  const styles = themedStyles[mode];
  const { isAuthenticated, isLoading, user, session } = useAuth();
  const sessionKey = sessionKeyFromAccessToken(session?.access_token, session?.refresh_token);
  const [pullAttempt, setPullAttempt] = useState(0);
  const [pullState, setPullState] = useState<{
    userId: string;
    sessionKey: string;
    status: "loading" | "ready" | "error";
    error?: string;
  } | null>(null);

  useEffect(() => {
    if (!isLocalMode && isAuthenticated && user?.id && sessionKey) {
      let cancelled = false;
      const controller = new AbortController();
      const userId = user.id;
      setPullState({ userId, sessionKey, status: "loading" });
      pullFromCloud(userId, controller.signal).then((result) => {
        if (!cancelled) {
          setPullState(result.success
            ? { userId, sessionKey, status: "ready" }
            : { userId, sessionKey, status: "error", error: result.error ?? "La récupération des données a échoué." });
        }
      }).catch((error: unknown) => {
        if (!cancelled) {
          setPullState({
            userId,
            sessionKey,
            status: "error",
            error: error instanceof Error ? error.message : "La récupération des données a échoué.",
          });
        }
      });
      return () => {
        cancelled = true;
        controller.abort();
      };
    }
    setPullState(null);
  }, [isAuthenticated, pullAttempt, sessionKey, user?.id]);

  const currentPull = user?.id && sessionKey && pullState?.userId === user.id && pullState.sessionKey === sessionKey
    ? pullState
    : null;
  if (!isLocalMode && (isLoading || (isAuthenticated && currentPull?.status !== "ready"))) {
    const hasPullError = isAuthenticated && currentPull?.status === "error";
    return (
      <LinearGradient
        colors={gradient.colors}
        locations={gradient.locations}
        start={gradient.start}
        end={gradient.end}
        style={styles.loadingContainer}
        testID={hasPullError ? "cloud-pull-error" : "cloud-loading"}
      >
        <View style={styles.cloudThemeControl}>
          <ThemeToggle />
        </View>
        {hasPullError ? (
          <>
            <Text style={styles.cloudPullErrorText}>
              Impossible de charger les données depuis le Cloud. {currentPull.error}
            </Text>
            <Pressable
              style={[styles.cloudPullRetryButton, cursorPointer]}
              testID="cloud-pull-retry"
              onPress={() => setPullAttempt((attempt) => attempt + 1)}
            >
              <Text style={styles.cloudPullRetryText}>Réessayer</Text>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator size="large" color={colors.primary} />
        )}
      </LinearGradient>
    );
  }

  if (!isLocalMode && !isAuthenticated) {
    return <AuthScreen />;
  }

  return <AuthenticatedApp key={user?.id ?? "local"} />;
}

function ThemedApp(): React.JSX.Element {
  const { mode } = useTheme();
  return (
    <>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <AppContent />
    </>
  );
}

export default function App(): React.JSX.Element {
  return (
    <ThemeProvider>
      <ThemedApp />
    </ThemeProvider>
  );
}
