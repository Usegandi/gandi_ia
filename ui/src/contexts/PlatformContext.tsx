import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";
import {
  PlatformConfigData,
  PLATFORM_FALLBACK,
  resolvePlatformConfig,
} from "../constants/platformDefaults";

interface PlatformContextValue {
  config: PlatformConfigData;
  loading: boolean;
  refresh: () => Promise<void>;
  text: (section: keyof PlatformConfigData["ui_texts"], key: string) => string;
}

const PlatformContext = createContext<PlatformContextValue | undefined>(undefined);

export const PlatformProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<PlatformConfigData>(resolvePlatformConfig(PLATFORM_FALLBACK));
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const response = await api.get("/platform/config/");
      setConfig(resolvePlatformConfig(response.data));
    } catch (error) {
      console.error("Error loading platform config:", error);
      setConfig(resolvePlatformConfig(PLATFORM_FALLBACK));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    const meta = config.ui_texts.meta;
    if (meta?.title) document.title = meta.title;
    const description = document.querySelector('meta[name="description"]');
    if (description && meta?.description) {
      description.setAttribute("content", meta.description);
    }
  }, [config]);

  const text = useCallback(
    (section: keyof PlatformConfigData["ui_texts"], key: string) => {
      const sectionData = config.ui_texts[section] as Record<string, string> | undefined;
      return sectionData?.[key] ?? "";
    },
    [config]
  );

  const value = useMemo(
    () => ({ config, loading, refresh, text }),
    [config, loading, refresh, text]
  );

  return <PlatformContext.Provider value={value}>{children}</PlatformContext.Provider>;
};

export const usePlatform = () => {
  const context = useContext(PlatformContext);
  if (!context) {
    throw new Error("usePlatform must be used within PlatformProvider");
  }
  return context;
};
