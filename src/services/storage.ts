import AsyncStorage from "@react-native-async-storage/async-storage";

const IDENTITIES_KEY = "identities";
const SELECTED_IDENTITY_KEY = "selected_identity";
const DAILY_LOGS_KEY = "daily_logs";
const REFLECTIONS_KEY = "reflections";

export type DailyLogStatus = "lived" | "not_today";

export type DailyLogEntry = {
  identityId: string;
  date: string; // YYYY-MM-DD, local
  status: DailyLogStatus;
  completedActions: number[]; // indexes into identity.actions
};

export type ReflectionEntry = {
  date: string; // YYYY-MM-DD, local
  content: string;
};

export type Identity = {
  id: string;
  name: string;
  vision: string;
  actions: string[];
  votes: number;
  createdAt: string;
  lastVotedDate?: string;
};

export async function saveIdentities(identities: Identity[]) {
  try {
    await AsyncStorage.setItem(
      IDENTITIES_KEY,
      JSON.stringify(identities)
    );
  } catch (error) {
    console.error("Failed to save identities:", error);
  }
}

export async function loadIdentities(): Promise<Identity[]> {
  try {
    const data = await AsyncStorage.getItem(IDENTITIES_KEY);

    if (!data) {
      return [];
    }

    const parsed = JSON.parse(data);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.map((identity: any): Identity => ({
      id: identity.id ?? Date.now().toString(),

      name: identity.name ?? identity.title ?? "Untitled",

      vision: identity.vision ?? "",

      actions: Array.isArray(identity.actions)
        ? identity.actions
        : [],

      votes: identity.votes ?? 0,

      createdAt:
        identity.createdAt ?? new Date().toISOString(),

      lastVotedDate: identity.lastVotedDate,
    }));
  } catch (error) {
    console.error("Failed to load identities:", error);
    return [];
  }
}

export async function saveSelectedIdentity(
  identityId: string | null
) {
  try {
    if (identityId === null) {
      await AsyncStorage.removeItem(
        SELECTED_IDENTITY_KEY
      );
      return;
    }

    await AsyncStorage.setItem(
      SELECTED_IDENTITY_KEY,
      identityId
    );
  } catch (error) {
    console.error(
      "Failed to save selected identity:",
      error
    );
  }
}

export async function loadSelectedIdentity() {
  try {
    return await AsyncStorage.getItem(
      SELECTED_IDENTITY_KEY
    );
  } catch (error) {
    console.error(
      "Failed to load selected identity:",
      error
    );
    return null;
  }
}

export async function saveDailyLogs(logs: DailyLogEntry[]) {
  try {
    await AsyncStorage.setItem(
      DAILY_LOGS_KEY,
      JSON.stringify(logs)
    );
  } catch (error) {
    console.error("Failed to save daily logs:", error);
  }
}

export async function loadDailyLogs(): Promise<DailyLogEntry[]> {
  try {
    const data = await AsyncStorage.getItem(DAILY_LOGS_KEY);

    if (!data) {
      return [];
    }

    const parsed = JSON.parse(data);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to load daily logs:", error);
    return [];
  }
}

export async function saveReflections(reflections: ReflectionEntry[]) {
  try {
    await AsyncStorage.setItem(
      REFLECTIONS_KEY,
      JSON.stringify(reflections)
    );
  } catch (error) {
    console.error("Failed to save reflections:", error);
  }
}

export async function loadReflections(): Promise<ReflectionEntry[]> {
  try {
    const data = await AsyncStorage.getItem(REFLECTIONS_KEY);

    if (!data) {
      return [];
    }

    const parsed = JSON.parse(data);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Failed to load reflections:", error);
    return [];
  }
}