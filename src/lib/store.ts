import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Organization, Project } from '../types';

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string, user: User) => void;
  logout: () => void;
}

interface AppState {
  currentOrg: Organization | null;
  currentProject: Project | null;
  sidebarCollapsed: boolean;
  theme: 'light' | 'dark';
  setCurrentOrg: (org: Organization | null) => void;
  setCurrentProject: (project: Project | null) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  setTheme: (theme: 'light' | 'dark') => void;
}

interface ChatState {
  messages: Array<{ role: 'user' | 'assistant'; content: string; sources?: any[] }>;
  isLoading: boolean;
  selectedDataset: string | null;
  useRAG: boolean;
  temperature: number;
  maxTokens: number;
  addMessage: (message: { role: 'user' | 'assistant'; content: string; sources?: any[] }) => void;
  setIsLoading: (loading: boolean) => void;
  setSelectedDataset: (datasetId: string | null) => void;
  setUseRAG: (useRAG: boolean) => void;
  setTemperature: (temperature: number) => void;
  setMaxTokens: (maxTokens: number) => void;
  clearMessages: () => void;
}

interface LogsState {
  logs: Array<any>;
  filters: {
    channel: string | null;
    level: string | null;
    dataset: string | null;
    bot: string | null;
  };
  connected: boolean;
  addLog: (log: any) => void;
  setFilters: (filters: Partial<LogsState['filters']>) => void;
  setConnected: (connected: boolean) => void;
  clearLogs: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      login: (token, user) => {
        localStorage.setItem('auth_token', token);
        set({ token, user, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('auth_token');
        set({ token: null, user: null, isAuthenticated: false });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);

// Упрощённый store для аутентификации с persist
export const useSimpleAuthStore = create<{
  isAuthenticated: boolean;
  setIsAuthenticated: (authenticated: boolean) => void;
}>()(
  persist(
    (set) => ({
      isAuthenticated: false,
      setIsAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
    }),
    {
      name: 'simple-auth-storage',
    }
  )
);

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      currentOrg: null,
      currentProject: null,
      sidebarCollapsed: false,
      theme: 'dark',
      setCurrentOrg: (org) => set({ currentOrg: org }),
      setCurrentProject: (project) => set({ currentProject: project }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      setTheme: (theme) => {
        set({ theme });
        if (typeof document !== 'undefined') {
          document.documentElement.className = theme;
        }
      },
    }),
    {
      name: 'app-storage',
    }
  )
);

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  isLoading: false,
  selectedDataset: null,
  useRAG: true,
  temperature: 0.7,
  maxTokens: 1000,
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setSelectedDataset: (datasetId) => set({ selectedDataset: datasetId }),
  setUseRAG: (useRAG) => set({ useRAG }),
  setTemperature: (temperature) => set({ temperature }),
  setMaxTokens: (maxTokens) => set({ maxTokens }),
  clearMessages: () => set({ messages: [] }),
}));

export const useLogsStore = create<LogsState>((set) => ({
  logs: [],
  filters: {
    channel: null,
    level: null,
    dataset: null,
    bot: null,
  },
  connected: false,
  addLog: (log) => set((state) => ({ logs: [log, ...state.logs].slice(0, 1000) })),
  setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
  setConnected: (connected) => set({ connected }),
  clearLogs: () => set({ logs: [] }),
}));