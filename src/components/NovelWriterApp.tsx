"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { AuthScreen } from "@/components/AuthScreen";
import { ChapterEditorColumn } from "@/components/ChapterEditorColumn";
import { ConfirmModal } from "@/components/ConfirmModal";
import { ExportModal } from "@/components/ExportModal";
import { ImportNovelModal } from "@/components/ImportNovelModal";
import { IntegrateNovelModal } from "@/components/IntegrateNovelModal";
import { ManualModal } from "@/components/ManualModal";
import {
  NarratologistStudio,
  type StudioTab,
} from "@/components/NarratologistStudio";
import { NovelsModal } from "@/components/NovelsModal";
import { SaveVersionModal } from "@/components/SaveVersionModal";
import { ToastContainer } from "@/components/ToastContainer";
import { TopBar } from "@/components/TopBar";
import { auditProseWithManualV19 } from "@/lib/narratologist-engine";
import { exportNovelToVectorPdf } from "@/lib/pdf-export";
import { countChaptersWords, sanitizeFilename } from "@/lib/text-utils";
import {
  AI_MODELS,
  DEFAULT_AUTHOR_PROFILE,
  NOVEL_GENRES,
  type ChapterItem,
  type EditorialPlanProposal,
  type ThemePlotSuggestion,
  type ClosureChecks,
  type NarrativeVoice,
  type NarratologistResponse,
  type NarratologistTask,
  type NovelRecord,
  type NovelSummary,
  type NovelVersionRecord,
  type StoryBible,
  type TheoreticalFrameworkId,
  type ToastItem,
  type UndoSnapshot,
  type UserProfile,
} from "@/types/editorial";

const MAX_UNDO_STEPS = 50;

const EMPTY_STORY_BIBLE: StoryBible = {
  structural: {
    controllingIdea: "",
    structureModel: "Tres actos (McKee / Todorov)",
    actSetup: "",
    actConfrontation: "",
    actResolution: "",
    tensionCurve: "",
    informationAsymmetry: "",
    structuralIssues: [],
    frameworkCitations: ["McKee", "Todorov", "Genette"],
  },
  characters: [],
  debts: [],
  lossMap: [],
  witnessObjects: [],
};

interface NarratologistOverrides {
  novelTitle?: string;
  premise?: string;
  genre?: string;
  chapters?: ChapterItem[];
  activeChapter?: ChapterItem | null;
  storyBible?: StoryBible;
  instruction?: string;
  voice?: NarrativeVoice;
}

function makeClientId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function downloadBlob(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function NovelWriterApp() {
  const [booting, setBooting] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [openrouterConfigured, setOpenrouterConfigured] = useState(false);

  const [novels, setNovels] = useState<NovelSummary[]>([]);
  const [currentNovelId, setCurrentNovelId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [premise, setPremise] = useState("");
  const [genre, setGenre] = useState<string>(NOVEL_GENRES[0]);
  const [settingGuatemala, setSettingGuatemala] = useState(true);
  const [chapters, setChapters] = useState<ChapterItem[]>([]);
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [storyBible, setStoryBible] = useState<StoryBible>(EMPTY_STORY_BIBLE);
  const [closureChecks, setClosureChecks] = useState<ClosureChecks>({});
  const [versions, setVersions] = useState<NovelVersionRecord[]>([]);

  const [selectedModel, setSelectedModel] = useState<string>(AI_MODELS[0].id);
  const [saveStatus, setSaveStatus] = useState<
    "saved" | "saving" | "dirty" | "error"
  >("saved");

  // Estado del estudio narratológico
  const [studioTab, setStudioTab] = useState<StudioTab>("temas");
  const [task, setTask] = useState<NarratologistTask>("suggest_themes");
  const [authorInterests, setAuthorInterests] = useState<string>(
    DEFAULT_AUTHOR_PROFILE
  );
  const [framework, setFramework] =
    useState<TheoreticalFrameworkId>("mckee_egri");
  const [voice, setVoice] = useState<NarrativeVoice>("tercera_estrecha");
  const [instruction, setInstruction] = useState("");
  const [autoNextParagraph, setAutoNextParagraph] = useState(true);
  const [busyNarratologist, setBusyNarratologist] = useState(false);
  const [narratologistResult, setNarratologistResult] =
    useState<NarratologistResponse | null>(null);

  // Historial Deshacer / Rehacer (50 pasos)
  const [undoStack, setUndoStack] = useState<UndoSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<UndoSnapshot[]>([]);

  // Modales y avisos
  const [novelsModalOpen, setNovelsModalOpen] = useState(false);
  const [importNovelModalOpen, setImportNovelModalOpen] = useState(false);
  const [integrateNovelModalOpen, setIntegrateNovelModalOpen] = useState(false);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [saveVersionModalOpen, setSaveVersionModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [savingVersion, setSavingVersion] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    description: string;
    confirmLabel?: string;
    danger?: boolean;
    onConfirm: () => void | Promise<void>;
  } | null>(null);

  const isDirtyRef = useRef(false);
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingUndoTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSnapshotRef = useRef<boolean>(false);

  const pushToast = useCallback(
    (
      message: string,
      tone: ToastItem["tone"] = "info",
      action?: { label: string; onAction: () => void }
    ) => {
      const id = makeClientId("toast");
      setToasts((prev) => [
        ...prev,
        {
          id,
          message,
          tone,
          actionLabel: action?.label,
          onAction: action?.onAction,
        },
      ]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, action ? 6500 : 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentSnapshot = useCallback(
    (label: string): UndoSnapshot => ({
      label,
      title,
      premise,
      chapters: structuredClone(chapters),
      activeChapterId,
      storyBible: structuredClone(storyBible),
    }),
    [title, premise, chapters, activeChapterId, storyBible]
  );

  const pushUndoSnapshot = useCallback(
    (label: string) => {
      const snap = currentSnapshot(label);
      setUndoStack((prev) => [...prev.slice(-(MAX_UNDO_STEPS - 1)), snap]);
      setRedoStack([]);
    },
    [currentSnapshot]
  );

  const markDirty = useCallback(() => {
    isDirtyRef.current = true;
    setSaveStatus("dirty");
  }, []);

  const handleUndo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const currentForRedo: UndoSnapshot = {
        label: last.label,
        title,
        premise,
        chapters: structuredClone(chapters),
        activeChapterId,
        storyBible: structuredClone(storyBible),
      };
      setRedoStack((rPrev) => [
        ...rPrev.slice(-(MAX_UNDO_STEPS - 1)),
        currentForRedo,
      ]);
      setTitle(last.title);
      setPremise(last.premise);
      setChapters(last.chapters);
      setActiveChapterId(last.activeChapterId);
      setStoryBible(last.storyBible);
      markDirty();
      pushToast(`Se deshizo: ${last.label}`, "info");
      return prev.slice(0, -1);
    });
  }, [title, premise, chapters, activeChapterId, storyBible, markDirty, pushToast]);

  const handleRedo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      const currentForUndo: UndoSnapshot = {
        label: last.label,
        title,
        premise,
        chapters: structuredClone(chapters),
        activeChapterId,
        storyBible: structuredClone(storyBible),
      };
      setUndoStack((uPrev) => [
        ...uPrev.slice(-(MAX_UNDO_STEPS - 1)),
        currentForUndo,
      ]);
      setTitle(last.title);
      setPremise(last.premise);
      setChapters(last.chapters);
      setActiveChapterId(last.activeChapterId);
      setStoryBible(last.storyBible);
      markDirty();
      pushToast(`Se rehizo: ${last.label}`, "info");
      return prev.slice(0, -1);
    });
  }, [title, premise, chapters, activeChapterId, storyBible, markDirty, pushToast]);

  // Atajos de teclado Ctrl+Z / Ctrl+Y / Cmd+Shift+Z
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);
      if (isEditable) return;

      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      if (e.key.toLowerCase() === "z" && !e.shiftKey) {
        if (undoStack.length > 0) {
          e.preventDefault();
          handleUndo();
        }
      } else if (
        e.key.toLowerCase() === "y" ||
        (e.key.toLowerCase() === "z" && e.shiftKey)
      ) {
        if (redoStack.length > 0) {
          e.preventDefault();
          handleRedo();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleUndo, handleRedo, undoStack.length, redoStack.length]);

  const loadVersions = useCallback(async (novelId: string) => {
    try {
      const res = await fetch(`/api/novels/${novelId}/versions`);
      if (!res.ok) return;
      const data = (await res.json()) as { versions?: NovelVersionRecord[] };
      setVersions(Array.isArray(data.versions) ? data.versions : []);
    } catch {
      // Silencioso
    }
  }, []);

  const hydrateNovel = useCallback(
    (novel: NovelRecord) => {
      const chs = Array.isArray(novel.chapters_json) ? novel.chapters_json : [];
      setCurrentNovelId(novel.id);
      setTitle(novel.title ?? "Sin título");
      setPremise(novel.premise ?? "");
      setSettingGuatemala(novel.setting_guatemala !== false);
      setChapters(chs);
      setActiveChapterId(
        novel.active_chapter_id &&
          chs.some((c) => c.id === novel.active_chapter_id)
          ? novel.active_chapter_id
          : chs[0]?.id ?? null
      );
      setStoryBible(
        novel.story_bible_json && novel.story_bible_json.structural
          ? novel.story_bible_json
          : EMPTY_STORY_BIBLE
      );
      setClosureChecks(novel.closure_checks_json ?? {});
      setUndoStack([]);
      setRedoStack([]);
      setNarratologistResult(null);
      isDirtyRef.current = false;
      setSaveStatus("saved");
      void loadVersions(novel.id);
    },
    [loadVersions]
  );

  const fetchNovelsList = useCallback(async (): Promise<NovelSummary[]> => {
    const res = await fetch("/api/novels");
    if (!res.ok) return [];
    const data = (await res.json()) as { novels?: NovelSummary[] };
    const list = Array.isArray(data.novels) ? data.novels : [];
    setNovels(list);
    return list;
  }, []);

  const openNovelById = useCallback(
    async (novelId: string) => {
      const res = await fetch(`/api/novels/${novelId}`);
      if (!res.ok) {
        pushToast("No se pudo abrir la novela seleccionada.", "error");
        return;
      }
      const data = (await res.json()) as { novel?: NovelRecord };
      if (data.novel) {
        hydrateNovel(data.novel);
      }
    },
    [hydrateNovel, pushToast]
  );

  const bootstrapUserWorkspace = useCallback(
    async (profile: UserProfile, hasOpenRouter: boolean) => {
      setUser(profile);
      setOpenrouterConfigured(hasOpenRouter);
      setSelectedModel(profile.preferred_model || AI_MODELS[0].id);
      setVoice(
        (profile.preferred_voice as NarrativeVoice) || "tercera_estrecha"
      );

      const list = await fetchNovelsList();
      if (list.length === 0) {
        const createdRes = await fetch("/api/novels", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ useSample: true }),
        });
        if (createdRes.ok) {
          const created = (await createdRes.json()) as { novel: NovelRecord };
          hydrateNovel(created.novel);
          await fetchNovelsList();
        }
        return;
      }

      const preferredId =
        profile.last_novel_id &&
        list.some((n) => n.id === profile.last_novel_id)
          ? profile.last_novel_id
          : list[0].id;
      await openNovelById(preferredId);
    },
    [fetchNovelsList, hydrateNovel, openNovelById]
  );

  // Arranque inicial de sesión
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          const data = (await res.json()) as {
            user?: UserProfile;
            openrouterConfigured?: boolean;
          };
          if (active && data.user) {
            await bootstrapUserWorkspace(
              data.user,
              Boolean(data.openrouterConfigured)
            );
          }
        }
      } catch {
        // Sin sesión
      } finally {
        if (active) setBooting(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [bootstrapUserWorkspace]);

  // Autoguardado con debounce en PostgreSQL
  const saveCurrentNovelNow = useCallback(async () => {
    if (!currentNovelId || !isDirtyRef.current) return;
    setSaveStatus("saving");
    try {
      const res = await fetch(`/api/novels/${currentNovelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          premise,
          controlling_idea: storyBible.structural.controllingIdea,
          structure_model: storyBible.structural.structureModel,
          setting_guatemala: settingGuatemala,
          chapters_json: chapters,
          active_chapter_id: activeChapterId,
          story_bible_json: storyBible,
          closure_checks_json: closureChecks,
        }),
      });
      if (!res.ok) {
        setSaveStatus("error");
        return;
      }
      isDirtyRef.current = false;
      setSaveStatus("saved");
      void fetchNovelsList();
    } catch {
      setSaveStatus("error");
    }
  }, [
    currentNovelId,
    title,
    premise,
    settingGuatemala,
    chapters,
    activeChapterId,
    storyBible,
    closureChecks,
    fetchNovelsList,
  ]);

  useEffect(() => {
    if (!isDirtyRef.current || !currentNovelId) return;
    if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = setTimeout(() => {
      void saveCurrentNovelNow();
    }, 1100);
    return () => {
      if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current);
    };
  }, [
    currentNovelId,
    title,
    premise,
    settingGuatemala,
    chapters,
    activeChapterId,
    storyBible,
    closureChecks,
    saveCurrentNovelNow,
  ]);

  const activeChapter = useMemo(
    () => chapters.find((c) => c.id === activeChapterId) ?? chapters[0] ?? null,
    [chapters, activeChapterId]
  );

  const totalWordCount = useMemo(
    () => countChaptersWords(chapters),
    [chapters]
  );

  const chapterAudit = useMemo(
    () => auditProseWithManualV19(activeChapter?.content ?? ""),
    [activeChapter?.content]
  );

  const handleChangeModel = async (modelId: string) => {
    setSelectedModel(modelId);
    try {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferred_model: modelId }),
      });
    } catch {
      // Silencioso
    }
  };

  const handleChangeVoice = async (nextVoice: NarrativeVoice) => {
    setVoice(nextVoice);
    try {
      await fetch("/api/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ preferred_voice: nextVoice }),
      });
    } catch {
      // Silencioso
    }
  };

  const handleLogout = async () => {
    await saveCurrentNovelNow();
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setCurrentNovelId(null);
    setChapters([]);
    setNovels([]);
  };

  const handleUpdateChapter = (
    id: string,
    patch: Partial<Pick<ChapterItem, "title" | "summary" | "content">>
  ) => {
    if (!lastTypingSnapshotRef.current) {
      pushUndoSnapshot("edición del capítulo");
      lastTypingSnapshotRef.current = true;
    }
    if (typingUndoTimerRef.current) clearTimeout(typingUndoTimerRef.current);
    typingUndoTimerRef.current = setTimeout(() => {
      lastTypingSnapshotRef.current = false;
    }, 2200);

    const now = new Date().toISOString();
    setChapters((prev) =>
      prev.map((ch) => (ch.id === id ? { ...ch, ...patch, updatedAt: now } : ch))
    );
    markDirty();
  };

  const handleAddChapter = (customTitle?: string, customContent?: string) => {
    pushUndoSnapshot("nuevo capítulo");
    const nextNum = chapters.length + 1;
    const newCh: ChapterItem = {
      id: makeClientId("cap"),
      number: nextNum,
      title: customTitle?.trim() || `Capítulo ${nextNum}. Nueva escena`,
      summary: "",
      content: customContent ?? "",
      updatedAt: new Date().toISOString(),
    };
    setChapters((prev) => [...prev, newCh]);
    setActiveChapterId(newCh.id);
    markDirty();
    pushToast(`Se creó «${newCh.title}».`, "success", {
      label: "Deshacer",
      onAction: handleUndo,
    });
  };

  const handleMoveChapter = (id: string, direction: -1 | 1) => {
    const idx = chapters.findIndex((c) => c.id === id);
    const target = idx + direction;
    if (idx < 0 || target < 0 || target >= chapters.length) return;
    pushUndoSnapshot("reordenar capítulos");
    setChapters((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return copy.map((c, i) => ({ ...c, number: i + 1 }));
    });
    markDirty();
  };

  const handleSaveChapterOrder = (orderedChapters: ChapterItem[]) => {
    pushUndoSnapshot("reordenar capítulos desde integración");
    setChapters(orderedChapters.map((c, i) => ({ ...c, number: i + 1 })));
    markDirty();
    pushToast("Orden de capítulos guardado en la novela.", "success", {
      label: "Deshacer",
      onAction: handleUndo,
    });
  };

  const handleDeleteChapter = (id: string) => {
    const target = chapters.find((c) => c.id === id);
    if (!target || chapters.length <= 1) return;
    setConfirmState({
      open: true,
      title: "Eliminar capítulo",
      description: `Se eliminará «${target.title}» del borrador actual. Podrás revertirlo con Deshacer.`,
      confirmLabel: "Eliminar",
      danger: true,
      onConfirm: () => {
        pushUndoSnapshot(`eliminar «${target.title}»`);
        setChapters((prev) => {
          const remaining = prev
            .filter((c) => c.id !== id)
            .map((c, idx) => ({ ...c, number: idx + 1 }));
          if (activeChapterId === id) {
            setActiveChapterId(remaining[0]?.id ?? null);
          }
          return remaining;
        });
        markDirty();
        setConfirmState(null);
        pushToast("Capítulo eliminado.", "warning", {
          label: "Deshacer",
          onAction: handleUndo,
        });
      },
    });
  };

  const handleImportNovelAsNew = async (
    importedTitle: string,
    importedChapters: ChapterItem[]
  ) => {
    await saveCurrentNovelNow();
    const res = await fetch("/api/novels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: importedTitle,
        premise: "",
        setting_guatemala: settingGuatemala,
        chapters_json: importedChapters,
      }),
    });
    if (!res.ok) {
      pushToast("No se pudo crear la novela con los capítulos cargados.", "error");
      return;
    }
    const data = (await res.json()) as { novel: NovelRecord };
    hydrateNovel(data.novel);
    await fetchNovelsList();
    pushToast(
      `Novela «${importedTitle}» cargada en ${importedChapters.length} capítulo(s) separados.`,
      "success"
    );
  };

  const handleReplaceCurrentChapters = (
    importedTitle: string,
    importedChapters: ChapterItem[]
  ) => {
    pushUndoSnapshot("cargar novela completa en capítulos");
    if (importedTitle.trim()) {
      setTitle(importedTitle.trim());
    }
    setChapters(importedChapters);
    setActiveChapterId(importedChapters[0]?.id ?? null);
    markDirty();
    pushToast(
      `Se cargaron ${importedChapters.length} capítulo(s) por separado.`,
      "success",
      {
        label: "Deshacer",
        onAction: handleUndo,
      }
    );
  };

  const handleRunNarratologist = async (
    overrideTask?: NarratologistTask,
    targetCharacter?: string,
    overrides?: NarratologistOverrides
  ) => {
    const effectiveTask = overrideTask ?? task;
    if (overrideTask) setTask(overrideTask);

    const effTitle = overrides?.novelTitle ?? title;
    const effPremise = overrides?.premise ?? premise;
    const effGenre = overrides?.genre ?? genre;
    const effChapters = overrides?.chapters ?? chapters;
    const effActiveChapter =
      overrides?.activeChapter !== undefined
        ? overrides.activeChapter
        : activeChapter;
    const effBible = overrides?.storyBible ?? storyBible;
    const effInstruction =
      overrides?.instruction !== undefined ? overrides.instruction : instruction;
    const effVoice = overrides?.voice ?? voice;

    setBusyNarratologist(true);
    try {
      const res = await fetch("/api/narratologist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: effectiveTask,
          framework,
          voice: effVoice,
          model: selectedModel,
          settingGuatemala,
          genre: effGenre,
          novelTitle: effTitle,
          premise: effPremise,
          controllingIdea: effBible.structural.controllingIdea,
          structureModel: effBible.structural.structureModel,
          chapters: effChapters,
          activeChapter: effActiveChapter,
          storyBible: effBible,
          instruction: effInstruction,
          targetCharacterName: targetCharacter,
          authorInterests,
        }),
      });

      const data = (await res.json()) as NarratologistResponse & {
        error?: string;
      };
      if (!res.ok) {
        pushToast(
          data.error ?? "No se pudo ejecutar el taller narratológico.",
          "error"
        );
        return;
      }

      setNarratologistResult(data);
      if (effectiveTask === "suggest_themes") {
        setStudioTab("temas");
      } else if (effectiveTask === "build_editorial_plan") {
        setStudioTab("plan");
      } else {
        setStudioTab("parrafos");
      }

      if (data.updatedStructural) {
        pushUndoSnapshot("actualización estructural del narratólogo");
        setStoryBible((prev) => ({
          ...prev,
          structural: {
            ...prev.structural,
            ...data.updatedStructural,
          },
        }));
        markDirty();
      }

      if (data.fallbackReason) {
        pushToast(data.fallbackReason, "warning");
      } else {
        pushToast(
          `Respuesta lista (${data.source === "openrouter" ? "OpenRouter" : "motor local"}).`,
          "success"
        );
      }
    } catch {
      pushToast("Error de red al consultar al narratólogo.", "error");
    } finally {
      setBusyNarratologist(false);
    }
  };

  const handleAdoptTheme = (suggestion: ThemePlotSuggestion) => {
    pushUndoSnapshot(`elegir trama «${suggestion.title}»`);
    const nextBible: StoryBible = {
      ...storyBible,
      structural: {
        ...storyBible.structural,
        controllingIdea: suggestion.controllingIdea,
        structureModel: suggestion.framework,
      },
      lossMap: [
        {
          id: makeClientId("loss"),
          character: "Protagonista",
          loss: suggestion.lossMap,
          cost: "Costo central de la trama",
        },
      ],
      witnessObjects: suggestion.witnessObject
        ? [suggestion.witnessObject]
        : storyBible.witnessObjects,
      debts: suggestion.witnessObject
        ? [
            {
              id: makeClientId("debt"),
              promise: `Cobro narrativo del objeto testigo: ${suggestion.witnessObject}`,
              plantedIn: "Capítulo 1",
              status: "open",
            },
          ]
        : storyBible.debts,
    };

    setTitle(suggestion.title);
    setPremise(suggestion.premise);
    setStoryBible(nextBible);
    markDirty();
    setStudioTab("plan");
    pushToast(
      `Trama «${suggestion.title}» elegida. Generando plan editorial editable…`,
      "info"
    );

    void handleRunNarratologist("build_editorial_plan", undefined, {
      novelTitle: suggestion.title,
      premise: suggestion.premise,
      storyBible: nextBible,
      genre,
    });
  };

  const handleApplyEditorialPlan = (plan: EditorialPlanProposal) => {
    pushUndoSnapshot("aplicar plan editorial y escaleta de capítulos");
    const now = new Date().toISOString();
    const nextChapters: ChapterItem[] =
      plan.chapterOutline && plan.chapterOutline.length > 0
        ? plan.chapterOutline.map((ch, idx) => ({
            id: makeClientId("cap"),
            number: idx + 1,
            title: ch.title || `Capítulo ${idx + 1}`,
            summary: `${ch.summary}${ch.manualFocus ? ` [Manual v1.9: ${ch.manualFocus}]` : ""}`,
            content: "",
            updatedAt: now,
          }))
        : chapters;

    const nextBible: StoryBible = {
      ...storyBible,
      structural: {
        ...storyBible.structural,
        controllingIdea:
          plan.controllingIdea || storyBible.structural.controllingIdea,
        structureModel:
          plan.structureModel || storyBible.structural.structureModel,
        actSetup: plan.actSetup || storyBible.structural.actSetup,
        actConfrontation:
          plan.actConfrontation || storyBible.structural.actConfrontation,
        actResolution: plan.actResolution || storyBible.structural.actResolution,
      },
      characters: plan.protagonistArc?.name
        ? [
            {
              id: makeClientId("char"),
              name: plan.protagonistArc.name,
              role: plan.protagonistArc.role || "Protagonista",
              arcType: "Transformative",
              framework: plan.structureModel || "McKee / Truby",
              want: plan.protagonistArc.want || "",
              need: plan.protagonistArc.need || "",
              ghostWound: plan.protagonistArc.ghostWound || "",
              lieBelieved: plan.protagonistArc.lieBelieved || "",
              ordinaryWorld: plan.actSetup || "",
              catalyst: "",
              midpointShift: "",
              darkNight: "",
              transformation: plan.actResolution || "",
            },
          ]
        : storyBible.characters,
    };

    const nextVoice = plan.narrativeVoice || voice;
    setChapters(nextChapters);
    setActiveChapterId(nextChapters[0]?.id ?? null);
    if (plan.narrativeVoice) {
      void handleChangeVoice(plan.narrativeVoice);
    }
    setStoryBible(nextBible);
    setInstruction("");
    markDirty();
    setNarratologistResult(null);
    setStudioTab("parrafos");
    pushToast(
      `Plan aplicado (${nextChapters.length} capítulos). Preparando 3 sugerencias para el párrafo 1…`,
      "success",
      { label: "Deshacer", onAction: handleUndo }
    );

    void handleRunNarratologist("write_paragraph_options", undefined, {
      chapters: nextChapters,
      activeChapter: nextChapters[0] ?? null,
      storyBible: nextBible,
      voice: nextVoice,
      instruction: "",
    });
  };

  const handleInsertParagraphOption = (text: string, label: string) => {
    if (!activeChapter) {
      handleAddChapter("Capítulo 1. Inicio", text);
      return;
    }
    pushUndoSnapshot(`insertar párrafo (${label})`);
    const separator = activeChapter.content.trim() ? "\n\n" : "";
    const nextContent = `${activeChapter.content.trimEnd()}${separator}${text.trim()}`;
    const updatedChapter: ChapterItem = {
      ...activeChapter,
      content: nextContent,
      updatedAt: new Date().toISOString(),
    };
    const nextChapters = chapters.map((ch) =>
      ch.id === activeChapter.id ? updatedChapter : ch
    );

    setChapters(nextChapters);
    setInstruction("");
    setNarratologistResult(null);
    markDirty();

    if (autoNextParagraph) {
      pushToast(
        "Párrafo insertado. Preparando 3 opciones para el siguiente…",
        "success",
        { label: "Deshacer", onAction: handleUndo }
      );
      void handleRunNarratologist("write_paragraph_options", undefined, {
        chapters: nextChapters,
        activeChapter: updatedChapter,
        instruction: "",
      });
    } else {
      pushToast(
        "Párrafo insertado. Cuando quieras, pide 3 opciones para el siguiente.",
        "success",
        { label: "Deshacer", onAction: handleUndo }
      );
    }
  };

  const handleInsertProseAppend = (prose: string) => {
    if (!activeChapter) {
      handleAddChapter("Capítulo 1. Inicio", prose);
      return;
    }
    pushUndoSnapshot("insertar prosa narratológica");
    const separator = activeChapter.content.trim() ? "\n\n" : "";
    const nextContent = `${activeChapter.content.trimEnd()}${separator}${prose.trim()}`;
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === activeChapter.id
          ? { ...ch, content: nextContent, updatedAt: new Date().toISOString() }
          : ch
      )
    );
    markDirty();
    pushToast("Prosa añadida al capítulo activo.", "success", {
      label: "Deshacer",
      onAction: handleUndo,
    });
  };

  const handleReplaceChapterProse = (prose: string) => {
    if (!activeChapter) return;
    pushUndoSnapshot("reemplazar capítulo con reescritura");
    setChapters((prev) =>
      prev.map((ch) =>
        ch.id === activeChapter.id
          ? { ...ch, content: prose.trim(), updatedAt: new Date().toISOString() }
          : ch
      )
    );
    markDirty();
    pushToast("Capítulo reemplazado con la nueva versión.", "success", {
      label: "Deshacer",
      onAction: handleUndo,
    });
  };

  const handleUpdateStoryBible = (next: StoryBible, label: string) => {
    pushUndoSnapshot(label);
    setStoryBible(next);
    markDirty();
  };

  const handleSaveVersion = async (note: string) => {
    if (!currentNovelId) return;
    setSavingVersion(true);
    try {
      await saveCurrentNovelNow();
      const res = await fetch(`/api/novels/${currentNovelId}/versions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note,
          title,
          chapters_json: chapters,
        }),
      });
      if (!res.ok) {
        pushToast("No se pudo guardar la versión.", "error");
        return;
      }
      await loadVersions(currentNovelId);
      pushToast("Versión guardada en el historial.", "success");
    } finally {
      setSavingVersion(false);
    }
  };

  const handleRestoreVersion = (version: NovelVersionRecord) => {
    setConfirmState({
      open: true,
      title: "Restaurar versión guardada",
      description: `Se reemplazarán los capítulos actuales por la versión «${version.note}». Podrás revertirlo con Deshacer.`,
      confirmLabel: "Restaurar",
      onConfirm: () => {
        pushUndoSnapshot(`restaurar «${version.note}»`);
        setTitle(version.title);
        setChapters(version.chapters_json);
        setActiveChapterId(version.chapters_json[0]?.id ?? null);
        markDirty();
        setConfirmState(null);
        pushToast("Versión restaurada.", "success", {
          label: "Deshacer",
          onAction: handleUndo,
        });
      },
    });
  };

  const handleDeleteVersion = (version: NovelVersionRecord) => {
    if (!currentNovelId) return;
    setConfirmState({
      open: true,
      title: "Eliminar versión del historial",
      description: `Se borrará permanentemente la versión «${version.note}».`,
      confirmLabel: "Eliminar",
      danger: true,
      onConfirm: async () => {
        const res = await fetch(
          `/api/novels/${currentNovelId}/versions/${version.id}`,
          { method: "DELETE" }
        );
        setConfirmState(null);
        if (res.ok) {
          await loadVersions(currentNovelId);
          pushToast("Versión eliminada.", "info");
        } else {
          pushToast("No se pudo eliminar la versión.", "error");
        }
      },
    });
  };

  const handleCreateNovel = async (
    newTitle: string,
    newPremise: string,
    useSample: boolean
  ) => {
    await saveCurrentNovelNow();
    const res = await fetch("/api/novels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle || undefined,
        premise: newPremise || undefined,
        useSample,
      }),
    });
    if (!res.ok) {
      pushToast("No se pudo crear la novela.", "error");
      return;
    }
    const data = (await res.json()) as { novel: NovelRecord };
    hydrateNovel(data.novel);
    await fetchNovelsList();
    setNovelsModalOpen(false);
    pushToast(`Novela «${data.novel.title}» creada.`, "success");
  };

  const handleDeleteNovel = (novel: NovelSummary) => {
    setConfirmState({
      open: true,
      title: "Eliminar novela",
      description: `Se eliminará permanentemente «${novel.title}» junto con su historial de versiones.`,
      confirmLabel: "Eliminar",
      danger: true,
      onConfirm: async () => {
        const res = await fetch(`/api/novels/${novel.id}`, {
          method: "DELETE",
        });
        setConfirmState(null);
        if (!res.ok) {
          pushToast("No se pudo eliminar la novela.", "error");
          return;
        }
        const remaining = await fetchNovelsList();
        if (currentNovelId === novel.id) {
          if (remaining.length > 0) {
            await openNovelById(remaining[0].id);
          } else {
            await handleCreateNovel("", "", true);
          }
        }
        pushToast("Novela eliminada.", "info");
      },
    });
  };

  const handleImportBackup = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        title?: string;
        premise?: string;
        setting_guatemala?: boolean;
        chapters?: ChapterItem[];
        chapters_json?: ChapterItem[];
        story_bible?: StoryBible;
        story_bible_json?: StoryBible;
        closure_checks?: ClosureChecks;
      };
      const importedChapters = Array.isArray(parsed.chapters)
        ? parsed.chapters
        : Array.isArray(parsed.chapters_json)
          ? parsed.chapters_json
          : [];
      if (importedChapters.length === 0) {
        pushToast("El respaldo JSON no contiene capítulos válidos.", "error");
        return;
      }
      const res = await fetch("/api/novels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: parsed.title || "Novela importada",
          premise: parsed.premise || "",
          setting_guatemala: parsed.setting_guatemala !== false,
          chapters_json: importedChapters,
          story_bible_json:
            parsed.story_bible ?? parsed.story_bible_json ?? EMPTY_STORY_BIBLE,
          closure_checks_json: parsed.closure_checks ?? {},
        }),
      });
      if (!res.ok) {
        pushToast("No se pudo importar el respaldo.", "error");
        return;
      }
      const data = (await res.json()) as { novel: NovelRecord };
      hydrateNovel(data.novel);
      await fetchNovelsList();
      setNovelsModalOpen(false);
      pushToast(`Respaldo «${data.novel.title}» importado.`, "success");
    } catch {
      pushToast("Archivo JSON inválido.", "error");
    }
  };

  // Exportaciones
  const handleExportTxt = () => {
    const body = [
      title.trim() || "Novela sin título",
      premise.trim() ? `\nPremisa: ${premise.trim()}` : "",
      "",
      ...chapters.map((ch) => `${ch.title}\n\n${ch.content.trim()}\n`),
    ].join("\n");
    downloadBlob(
      body,
      `${sanitizeFilename(title)}.txt`,
      "text/plain;charset=utf-8"
    );
    pushToast("Archivo .txt descargado.", "success");
  };

  const handleExportMd = () => {
    const body = [
      `# ${title.trim() || "Novela sin título"}`,
      premise.trim() ? `\n> ${premise.trim()}` : "",
      "",
      ...chapters.map((ch) => `## ${ch.title}\n\n${ch.content.trim()}\n`),
    ].join("\n");
    downloadBlob(
      body,
      `${sanitizeFilename(title)}.md`,
      "text/markdown;charset=utf-8"
    );
    pushToast("Archivo .md descargado.", "success");
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: "Escritor de novelas · Narratólogo + Manual de estilo v1.9",
      title,
      premise,
      genre,
      setting_guatemala: settingGuatemala,
      chapters,
      story_bible: storyBible,
      closure_checks: closureChecks,
      versions,
    };
    downloadBlob(
      JSON.stringify(payload, null, 2),
      `${sanitizeFilename(title)}.json`,
      "application/json;charset=utf-8"
    );
    pushToast("Respaldo .json descargado.", "success");
  };

  const handleExportPdf = () => {
    exportNovelToVectorPdf(title, premise, chapters, user?.name);
    pushToast("PDF vectorial generado.", "success");
  };

  const handleCopyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      pushToast("Texto copiado al portapapeles.", "success");
    } catch {
      pushToast("No se pudo copiar automáticamente.", "warning");
    }
  };

  if (booting) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-papel">
        <div className="flex items-center gap-2.5 rounded-xl border border-piedra bg-hoja px-5 py-3.5 text-sm text-tinta-suave shadow-hoja">
          <Loader2 className="h-4 w-4 animate-spin text-violeta" />
          Abriendo taller narratológico…
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(u, configured) => {
          void bootstrapUserWorkspace(u, configured);
        }}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-papel">
      <TopBar
        user={user}
        saveStatus={saveStatus}
        selectedModel={selectedModel}
        openrouterConfigured={openrouterConfigured}
        onChangeModel={handleChangeModel}
        onOpenNovels={() => setNovelsModalOpen(true)}
        onOpenManual={() => setManualModalOpen(true)}
        onOpenSaveVersion={() => setSaveVersionModalOpen(true)}
        onOpenExport={() => setExportModalOpen(true)}
        onLogout={handleLogout}
      />

      <main className="mx-auto grid w-full max-w-[1480px] flex-1 grid-cols-1 gap-4 p-3 sm:p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(380px,0.95fr)]">
        <ChapterEditorColumn
          title={title}
          premise={premise}
          settingGuatemala={settingGuatemala}
          chapters={chapters}
          activeChapter={activeChapter}
          totalWordCount={totalWordCount}
          undoCount={undoStack.length}
          redoCount={redoStack.length}
          lastUndoLabel={undoStack[undoStack.length - 1]?.label}
          lastRedoLabel={redoStack[redoStack.length - 1]?.label}
          chapterAudit={chapterAudit}
          busyWriting={busyNarratologist}
          onChangeTitle={(next) => {
            setTitle(next);
            markDirty();
          }}
          onChangePremise={(next) => {
            setPremise(next);
            markDirty();
          }}
          onToggleGuatemala={(next) => {
            setSettingGuatemala(next);
            markDirty();
          }}
          onSelectChapter={(id) => {
            setActiveChapterId(id);
            markDirty();
          }}
          onAddChapter={() => handleAddChapter()}
          onDeleteChapter={handleDeleteChapter}
          onMoveChapter={handleMoveChapter}
          onUpdateChapter={handleUpdateChapter}
          onOpenImportNovel={() => setImportNovelModalOpen(true)}
          onOpenIntegrateNovel={() => setIntegrateNovelModalOpen(true)}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onQuickWriteScene={() => {
            setStudioTab("parrafos");
            void handleRunNarratologist("write_paragraph_options");
          }}
          onQuickContinue={() => {
            setStudioTab("plan");
            void handleRunNarratologist("build_editorial_plan");
          }}
          onQuickRewriteSjuzhet={() => {
            setStudioTab("parrafos");
            void handleRunNarratologist("rewrite_sjuzhet");
          }}
        />

        <NarratologistStudio
          activeTab={studioTab}
          onChangeTab={setStudioTab}
          novelTitle={title}
          premise={premise}
          genre={genre}
          onChangeGenre={setGenre}
          activeChapter={activeChapter}
          authorInterests={authorInterests}
          onChangeAuthorInterests={setAuthorInterests}
          framework={framework}
          onChangeFramework={setFramework}
          voice={voice}
          onChangeVoice={handleChangeVoice}
          instruction={instruction}
          onChangeInstruction={setInstruction}
          autoNextParagraph={autoNextParagraph}
          onToggleAutoNextParagraph={setAutoNextParagraph}
          busy={busyNarratologist}
          result={narratologistResult}
          storyBible={storyBible}
          versions={versions}
          onRunTask={(overrideTask, targetCharacter) =>
            void handleRunNarratologist(overrideTask, targetCharacter)
          }
          onAdoptTheme={handleAdoptTheme}
          onApplyEditorialPlan={handleApplyEditorialPlan}
          onInsertParagraphOption={handleInsertParagraphOption}
          onInsertProseAppend={handleInsertProseAppend}
          onReplaceChapterProse={handleReplaceChapterProse}
          onCopyText={handleCopyText}
          onUpdateStoryBible={handleUpdateStoryBible}
          onRestoreVersion={handleRestoreVersion}
          onDeleteVersion={handleDeleteVersion}
        />
      </main>

      <NovelsModal
        open={novelsModalOpen}
        novels={novels}
        currentNovelId={currentNovelId}
        onSelectNovel={(id) => {
          void saveCurrentNovelNow().then(() => openNovelById(id));
          setNovelsModalOpen(false);
        }}
        onCreateNovel={handleCreateNovel}
        onDeleteNovel={handleDeleteNovel}
        onImportBackup={handleImportBackup}
        onOpenImportFullNovel={() => setImportNovelModalOpen(true)}
        onClose={() => setNovelsModalOpen(false)}
      />

      <ImportNovelModal
        open={importNovelModalOpen}
        currentNovelTitle={title}
        onImportAsNewNovel={(t, chs) => {
          void handleImportNovelAsNew(t, chs);
        }}
        onReplaceCurrentChapters={handleReplaceCurrentChapters}
        onClose={() => setImportNovelModalOpen(false)}
      />

      <IntegrateNovelModal
        open={integrateNovelModalOpen}
        title={title}
        premise={premise}
        chapters={chapters}
        onCopyIntegrated={(txt) => void handleCopyText(txt)}
        onDownloadIntegratedTxt={(txt) => {
          downloadBlob(
            txt,
            `${sanitizeFilename(title)}-integrada.txt`,
            "text/plain;charset=utf-8"
          );
          pushToast("Novela integrada (.txt) descargada.", "success");
        }}
        onDownloadIntegratedMd={(md) => {
          downloadBlob(
            md,
            `${sanitizeFilename(title)}-integrada.md`,
            "text/markdown;charset=utf-8"
          );
          pushToast("Novela integrada (.md) descargada.", "success");
        }}
        onExportIntegratedPdf={(orderedChapters) => {
          exportNovelToVectorPdf(title, premise, orderedChapters, user?.name);
          pushToast("PDF vectorial de la novela integrada generado.", "success");
        }}
        onSaveChapterOrder={handleSaveChapterOrder}
        onClose={() => setIntegrateNovelModalOpen(false)}
      />

      <ManualModal
        open={manualModalOpen}
        closureChecks={closureChecks}
        onToggleClosureCheck={(id) => {
          setClosureChecks((prev) => ({ ...prev, [id]: !prev[id] }));
          markDirty();
        }}
        onClose={() => setManualModalOpen(false)}
      />

      <SaveVersionModal
        open={saveVersionModalOpen}
        busy={savingVersion}
        onClose={() => setSaveVersionModalOpen(false)}
        onSave={handleSaveVersion}
      />

      <ExportModal
        open={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        onExportTxt={handleExportTxt}
        onExportMd={handleExportMd}
        onExportJson={handleExportJson}
        onExportPdf={handleExportPdf}
      />

      <ConfirmModal
        open={Boolean(confirmState?.open)}
        title={confirmState?.title ?? ""}
        description={confirmState?.description ?? ""}
        confirmLabel={confirmState?.confirmLabel}
        danger={confirmState?.danger}
        onConfirm={() => {
          void confirmState?.onConfirm();
        }}
        onCancel={() => setConfirmState(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
