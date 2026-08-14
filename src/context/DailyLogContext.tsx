import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";

import {
  DailyLogEntry,
  ReflectionEntry,
  loadDailyLogs,
  loadReflections,
  saveDailyLogs,
  saveReflections,
} from "../services/storage";
import { todayKey } from "../utils/date";

type DailyLogContextType = {
  ready: boolean;

  /** Today's entry for an identity, if it's already been closed today. */
  getTodayEntry: (identityId: string) => DailyLogEntry | undefined;

  /** Has this identity already been marked lived or not-today, today? */
  isClosedToday: (identityId: string) => boolean;

  /** Given the full list of identity ids, are they all closed today? */
  areAllClosedToday: (identityIds: string[]) => boolean;

  markLived: (identityId: string, completedActions: number[]) => void;
  markNotToday: (identityId: string) => void;

  /** All-time count of "lived" days for one identity (Progress screen). */
  daysLivedCount: (identityId: string) => number;

  /** All-time count of "lived" entries across every identity (Growth Tree). */
  totalGrowthPoints: () => number;

  hasReflectionToday: () => boolean;
  todaysReflection: () => string;
  saveTodaysReflection: (content: string) => void;

  /** All reflections, newest first (for the Journal tab). */
  allReflections: () => ReflectionEntry[];
};

const DailyLogContext = createContext<DailyLogContextType | undefined>(
  undefined
);

export function DailyLogProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [logs, setLogs] = useState<DailyLogEntry[]>([]);
  const [reflections, setReflections] = useState<ReflectionEntry[]>([]);

  useEffect(() => {
    async function loadData() {
      const [savedLogs, savedReflections] = await Promise.all([
        loadDailyLogs(),
        loadReflections(),
      ]);

      setLogs(savedLogs);
      setReflections(savedReflections);
      setReady(true);
    }

    loadData();
  }, []);

  useEffect(() => {
    if (ready) {
      saveDailyLogs(logs);
    }
  }, [logs, ready]);

  useEffect(() => {
    if (ready) {
      saveReflections(reflections);
    }
  }, [reflections, ready]);

  function getTodayEntry(identityId: string) {
    const today = todayKey();

    return logs.find(
      (entry) => entry.identityId === identityId && entry.date === today
    );
  }

  function isClosedToday(identityId: string) {
    return getTodayEntry(identityId) !== undefined;
  }

  function areAllClosedToday(identityIds: string[]) {
    if (identityIds.length === 0) return false;

    return identityIds.every((id) => isClosedToday(id));
  }

  function upsertToday(identityId: string, entry: Omit<DailyLogEntry, "identityId" | "date">) {
    const today = todayKey();

    setLogs((previous) => {
      const withoutToday = previous.filter(
        (item) => !(item.identityId === identityId && item.date === today)
      );

      return [
        ...withoutToday,
        { identityId, date: today, ...entry },
      ];
    });
  }

  function markLived(identityId: string, completedActions: number[]) {
    upsertToday(identityId, { status: "lived", completedActions });
  }

  function markNotToday(identityId: string) {
    upsertToday(identityId, { status: "not_today", completedActions: [] });
  }

  function daysLivedCount(identityId: string) {
    return logs.filter(
      (entry) => entry.identityId === identityId && entry.status === "lived"
    ).length;
  }

  function totalGrowthPoints() {
    return logs.filter((entry) => entry.status === "lived").length;
  }

  function hasReflectionToday() {
    const today = todayKey();
    return reflections.some((entry) => entry.date === today);
  }

  function todaysReflection() {
    const today = todayKey();
    return reflections.find((entry) => entry.date === today)?.content ?? "";
  }

  function saveTodaysReflection(content: string) {
    const today = todayKey();

    setReflections((previous) => {
      const withoutToday = previous.filter((entry) => entry.date !== today);
      return [...withoutToday, { date: today, content }];
    });
  }

  function allReflections() {
    return [...reflections].sort((a, b) => (a.date < b.date ? 1 : -1));
  }

  return (
    <DailyLogContext.Provider
      value={{
        ready,
        getTodayEntry,
        isClosedToday,
        areAllClosedToday,
        markLived,
        markNotToday,
        daysLivedCount,
        totalGrowthPoints,
        hasReflectionToday,
        todaysReflection,
        saveTodaysReflection,
        allReflections,
      }}
    >
      {children}
    </DailyLogContext.Provider>
  );
}

export function useDailyLog() {
  const context = useContext(DailyLogContext);

  if (!context) {
    throw new Error("useDailyLog must be used inside DailyLogProvider");
  }

  return context;
}
