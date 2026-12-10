"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export interface AuthUser {
  identifier: string;
  name: string;
  role?: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: AuthUser | null;
}

interface AuthContextValue extends AuthState {
  login: (identifier: string, name?: string, role?: string) => void;
  logout: () => void;
}

const AUTH_STORAGE_KEY = "chitranshu_pharma_auth_v1";
const LOGGED_OUT_STATE: AuthState = { isAuthenticated: false, user: null };
const DEFAULT_SNAPSHOT = JSON.stringify(LOGGED_OUT_STATE);

const listeners = new Set<() => void>();

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (e: StorageEvent) => {
    if (e.key === AUTH_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot(): string {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEY) ?? DEFAULT_SNAPSHOT;
  } catch {
    return DEFAULT_SNAPSHOT;
  }
}

function getServerSnapshot(): string {
  return DEFAULT_SNAPSHOT;
}

function writeAuth(nextState: AuthState) {
  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage write errors
  }
  emitChange();
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const authState = useMemo<AuthState>(() => {
    try {
      const parsed = JSON.parse(snapshot) as AuthState;
      if (parsed && typeof parsed.isAuthenticated === "boolean") {
        return parsed;
      }
      return LOGGED_OUT_STATE;
    } catch {
      return LOGGED_OUT_STATE;
    }
  }, [snapshot]);

  const login = (identifier: string, name?: string, role?: string) => {
    const cleanId = identifier.trim();
    const displayName =
      name?.trim() ||
      (cleanId.includes("@") ? cleanId.split("@")[0] : cleanId);
    writeAuth({
      isAuthenticated: true,
      user: {
        identifier: cleanId,
        name: displayName,
        ...(role?.trim() ? { role: role.trim() } : {}),
      },
    });
  };

  const logout = () => {
    writeAuth(LOGGED_OUT_STATE);
  };

  return (
    <AuthContext.Provider value={{ ...authState, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
