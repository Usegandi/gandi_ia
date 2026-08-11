import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  scraperService,
  ScraperConfigDraft,
  SearchSession,
  SearchSessionMessage,
  SCRAPER_SESSION_STORAGE_KEY,
} from "../services/scraperService";

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const toChatMessages = (sessionMessages: SearchSessionMessage[]): ChatMessage[] =>
  sessionMessages.map((message) => ({
    role: message.sender,
    content: message.content,
  }));

const messagesFromSession = (messages: SearchSessionMessage[] | undefined): ChatMessage[] =>
  messages?.length ? toChatMessages(messages) : [];

const isMeaningfulConfigChange = (field: keyof ScraperConfigDraft, value: string | number) => {
  if (field === "profile_id") return Number(value) > 0;
  if (typeof value === "number") return true;
  return String(value).trim() !== "";
};

interface UseSearchSessionOptions {
  sessionId: number | null;
  config: ScraperConfigDraft;
  profiles: { id: number }[];
  defaultConfig: ScraperConfigDraft;
  sessionResetError: string;
  hasCredits: boolean;
  interactionDisabled?: boolean;
  onSessionReady: (id: number, config: ScraperConfigDraft) => void;
  onSessionClear: () => void;
  onConfigChange: (config: ScraperConfigDraft) => void;
  onCompleteChange: (value: boolean) => void;
}

export const useSearchSession = ({
  sessionId,
  config,
  profiles,
  defaultConfig,
  sessionResetError,
  hasCredits,
  interactionDisabled = false,
  onSessionReady,
  onSessionClear,
  onConfigChange,
  onCompleteChange,
}: UseSearchSessionOptions) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(() => Boolean(sessionId) || !interactionDisabled);
  const [initError, setInitError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const [showNewSessionDialog, setShowNewSessionDialog] = useState(false);

  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const loadedSessionRef = useRef<number | null>(null);
  const shouldAutoScrollRef = useRef(false);
  const ensuringSessionRef = useRef<Promise<number> | null>(null);
  const sessionFetchGenerationRef = useRef(0);
  const chatInFlightRef = useRef(false);
  const sendRequestIdRef = useRef(0);
  const messagesRef = useRef(messages);

  const updateMessages = useCallback((updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => {
    setMessages((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      messagesRef.current = next;
      return next;
    });
  }, []);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const applySessionState = useCallback(
    (
      session: SearchSession,
      options?: {
        preserveMessages?: boolean;
        mergeConfig?: ScraperConfigDraft;
        syncParent?: boolean;
      }
    ) => {
      loadedSessionRef.current = session.session_id;
      shouldAutoScrollRef.current = false;
      if (!options?.preserveMessages) {
        updateMessages(messagesFromSession(session.messages));
      }
      if (options?.syncParent !== false) {
        onSessionReady(session.session_id, {
          ...session.config,
          ...(options?.mergeConfig ?? {}),
        });
        onCompleteChange(session.is_complete);
      }
    },
    [onSessionReady, onCompleteChange, updateMessages]
  );

  const ensureSession = useCallback(async (): Promise<number> => {
    if (interactionDisabled) {
      throw new Error("Profile required before starting a search session.");
    }
    if (sessionId) return sessionId;
    if (ensuringSessionRef.current) return ensuringSessionRef.current;

    ensuringSessionRef.current = (async () => {
      const profileId = config.profile_id ?? profiles[0]?.id;
      const session = (await scraperService.createSession(profileId)) as SearchSession;
      applySessionState(session, { preserveMessages: true, mergeConfig: config });
      return session.session_id;
    })();

    try {
      return await ensuringSessionRef.current;
    } finally {
      ensuringSessionRef.current = null;
    }
  }, [interactionDisabled, sessionId, config, profiles, applySessionState]);

  const scrollChatToBottom = useCallback((smooth = true) => {
    const container = messagesContainerRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
  }, []);

  useEffect(() => {
    if (!shouldAutoScrollRef.current) return;
    scrollChatToBottom();
  }, [messages, loading, scrollChatToBottom]);

  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        setInitError(null);

        if (chatInFlightRef.current) {
          return;
        }

        const fetchGeneration = ++sessionFetchGenerationRef.current;

        if (!sessionId) {
          if (interactionDisabled) {
            updateMessages([]);
            return;
          }

          const profileId = config.profile_id ?? profiles[0]?.id;
          if (!profileId) {
            updateMessages([]);
            return;
          }

          const session = (await scraperService.createSession(profileId)) as SearchSession;
          if (cancelled || fetchGeneration !== sessionFetchGenerationRef.current || chatInFlightRef.current) {
            return;
          }

          applySessionState(session);
          return;
        }

        if (loadedSessionRef.current === sessionId) {
          return;
        }

        const session = await scraperService.getSession(sessionId);
        if (cancelled || fetchGeneration !== sessionFetchGenerationRef.current || chatInFlightRef.current) {
          return;
        }

        applySessionState(session);
      } catch (err) {
        console.error("Error loading search session:", err);
        if (!cancelled) {
          loadedSessionRef.current = null;
          sessionStorage.removeItem(SCRAPER_SESSION_STORAGE_KEY);
          updateMessages([]);
          onSessionClear();
        }
      } finally {
        if (!cancelled) {
          setInitializing(false);
        }
      }
    };

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, [
    sessionId,
    config.profile_id,
    profiles,
    interactionDisabled,
    applySessionState,
    onSessionClear,
    updateMessages,
  ]);

  const persistConfig = useCallback(
    (field: keyof ScraperConfigDraft, value: string | number) => {
      if (interactionDisabled) return;
      const updated = { ...config, [field]: value };
      onConfigChange(updated);

      if (!isMeaningfulConfigChange(field, value) && !sessionId) return;

      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(async () => {
        try {
          const activeSessionId = await ensureSession();
          const session = await scraperService.updateSessionConfig(activeSessionId, {
            [field]: value,
          });
          onConfigChange(session.config);
          onCompleteChange(session.is_complete);
        } catch (err) {
          console.error("Error saving config field:", err);
        }
      }, 400);
    },
    [config, sessionId, onConfigChange, onCompleteChange, ensureSession, interactionDisabled]
  );

  const handleSend = async (e: FormEvent) => {
    e.preventDefault();
    if (interactionDisabled || !input.trim() || loading || !hasCredits) return;

    const userMsg = input.trim();
    const requestId = ++sendRequestIdRef.current;

    setInput("");
    setLoading(true);
    shouldAutoScrollRef.current = true;
    sessionFetchGenerationRef.current += 1;
    chatInFlightRef.current = true;
    updateMessages((prev) => [...prev, { role: "user", content: userMsg }]);

    try {
      const activeSessionId = await ensureSession();
      if (requestId !== sendRequestIdRef.current) return;

      const response = await scraperService.sendChatMessage(userMsg, activeSessionId);
      if (requestId !== sendRequestIdRef.current) return;

      loadedSessionRef.current = response.session_id;
      sessionFetchGenerationRef.current += 1;
      updateMessages(messagesFromSession(response.messages));

      if (response.session_id !== sessionId) {
        onSessionReady(response.session_id, response.config);
        onCompleteChange(response.is_complete);
      } else {
        onConfigChange(response.config);
        onCompleteChange(response.is_complete);
      }
    } catch (err) {
      if (requestId !== sendRequestIdRef.current) return;
      console.error("Error communicating with scraper chat:", err);
      updateMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Lo siento, tuve un problema al procesar tu solicitud. ¿Podrías volver a intentarlo?",
        },
      ]);
    } finally {
      if (requestId === sendRequestIdRef.current) {
        chatInFlightRef.current = false;
        setLoading(false);
      }
    }
  };

  const handleNewSession = async () => {
    if (interactionDisabled) return;
    setResetting(true);
    setInitError(null);
    try {
      const profileId = config.profile_id ?? profiles[0]?.id;
      await scraperService.resetSession(profileId);
      loadedSessionRef.current = null;
      onSessionClear();
      onConfigChange({
        ...defaultConfig,
        profile_id: profileId ?? defaultConfig.profile_id,
      });
      onCompleteChange(false);
      setInput("");
      setShowNewSessionDialog(false);
    } catch (err) {
      console.error("Error resetting search session:", err);
      setInitError(sessionResetError);
    } finally {
      setResetting(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    loading,
    initializing,
    initError,
    resetting,
    showNewSessionDialog,
    setShowNewSessionDialog,
    messagesContainerRef,
    handleSend,
    handleNewSession,
    persistConfig,
  };
};
