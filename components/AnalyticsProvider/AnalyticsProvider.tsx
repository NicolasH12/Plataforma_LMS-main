'use client';

import {
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  createContext,
} from 'react';
import { usePathname } from 'next/navigation';

type AnalyticsProviderProps = {
  courseSlug: string;
  children: ReactNode;
};

type AccessLogEvent = {
  courseSlug: string;
  activityId?: string;
  pathname: string;
  sessionId: string;
  eventType:
    | 'access'
    | 'heartbeat'
    | 'pause'
    | 'resume'
    | 'final'
    | 'activityCompleted'
    | 'forumPost'
    | 'submission';
  timestamp: string;
  activityCount?: number;
};

export type AnalyticsContextType = {
  trackActivityCompleted: (activityId: string) => void;
  trackForumPost: () => void;
  trackSubmission: () => void;
};

const AnalyticsContext = createContext<AnalyticsContextType | undefined>(
  undefined,
);

export function useAnalytics() {
  const context = useContext(AnalyticsContext);
  if (!context) {
    return {
      trackActivityCompleted: () => {},
      trackForumPost: () => {},
      trackSubmission: () => {},
    };
  }
  return context;
}

const HEARTBEAT_INTERVAL_MS = 30000;

function createSessionId() {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }

  return `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function getActivityId(courseSlug: string, pathname: string) {
  const pathSegments = pathname.split('/').filter(Boolean);

  const courseIndex = pathSegments.findIndex(
    (segment) => segment === 'courses',
  );
  if (courseIndex < 0) {
    return undefined;
  }

  if (pathSegments[courseIndex + 1] !== courseSlug) {
    return undefined;
  }

  return pathSegments[courseIndex + 2] || undefined;
}

function sendAccessLog(events: AccessLogEvent[], useBeacon = false) {
  if (!events.length) {
    return;
  }

  const payload = JSON.stringify({ events });

  if (
    useBeacon &&
    typeof navigator !== 'undefined' &&
    typeof navigator.sendBeacon === 'function'
  ) {
    const blob = new Blob([payload], { type: 'application/json' });
    navigator.sendBeacon('/api/access-log', blob);
    return;
  }

  fetch('/api/access-log', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: payload,
    keepalive: true,
  }).catch((error) => {
    console.error('[AnalyticsProvider] failed to send access log', error);
  });
}

export function AnalyticsProvider({
  courseSlug,
  children,
}: AnalyticsProviderProps) {
  const pathname = usePathname();
  const sessionIdRef = useRef<string>(createSessionId());
  const timerRef = useRef<number | undefined>(undefined);
  const queuedEventsRef = useRef<AccessLogEvent[]>([]);
  const hasFlushedRef = useRef(false);
  const isPausedRef = useRef(false);
  const lastTrackedPathRef = useRef<string | null>(null);
  const visitedActivitiesRef = useRef<Set<string>>(new Set());

  const pathnameRef = useRef(pathname ?? '');
  const activityIdRef = useRef(
    pathname ? getActivityId(courseSlug, pathname) : undefined,
  );

  useEffect(() => {
    pathnameRef.current = pathname ?? '';
    activityIdRef.current = pathname
      ? getActivityId(courseSlug, pathname)
      : undefined;
  }, [pathname, courseSlug]);

  const enqueueEvent = useCallback(
    (eventType: AccessLogEvent['eventType'], activityId?: string) => {
      const event: AccessLogEvent = {
        courseSlug,
        activityId: activityId ?? activityIdRef.current,
        pathname: pathnameRef.current,
        sessionId: sessionIdRef.current,
        eventType,
        timestamp: new Date().toISOString(),
      };
      queuedEventsRef.current.push(event);

      if (eventType === 'access' && activityIdRef.current) {
        visitedActivitiesRef.current.add(activityIdRef.current);
      }
    },
    [courseSlug],
  );

  const flushEvents = useCallback((useBeacon = false) => {
    if (!queuedEventsRef.current.length) {
      return;
    }

    const eventsToSend = queuedEventsRef.current.splice(0);
    const enrichedEvents = eventsToSend.map((event) => ({
      ...event,
      activityCount: visitedActivitiesRef.current.size,
    }));

    sendAccessLog(enrichedEvents as any, useBeacon);
  }, []);

  const analyticsValue: AnalyticsContextType = {
    trackActivityCompleted: useCallback(
      (activityId: string) => {
        enqueueEvent('activityCompleted', activityId);
        flushEvents();
      },
      [enqueueEvent, flushEvents],
    ),
    trackForumPost: useCallback(() => {
      enqueueEvent('forumPost');
      flushEvents();
    }, [enqueueEvent, flushEvents]),
    trackSubmission: useCallback(() => {
      enqueueEvent('submission');
      flushEvents();
    }, [enqueueEvent, flushEvents]),
  };

  useEffect(() => {
    if (!courseSlug) {
      return;
    }

    const sendHeartbeat = () => {
      enqueueEvent('heartbeat');
      flushEvents();
    };

    const stopHeartbeat = () => {
      if (timerRef.current !== undefined) {
        window.clearInterval(timerRef.current);
        timerRef.current = undefined;
      }
    };

    const startHeartbeat = () => {
      if (timerRef.current !== undefined) {
        return;
      }

      timerRef.current = window.setInterval(
        sendHeartbeat,
        HEARTBEAT_INTERVAL_MS,
      );
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        if (!isPausedRef.current) {
          isPausedRef.current = true;
          enqueueEvent('pause');
          flushEvents(true);
        }
        stopHeartbeat();
        return;
      }

      if (isPausedRef.current) {
        isPausedRef.current = false;
        enqueueEvent('resume');
        flushEvents();
      }

      startHeartbeat();
    };

    const handleUnload = () => {
      if (hasFlushedRef.current) {
        return;
      }

      hasFlushedRef.current = true;
      enqueueEvent('final');
      flushEvents(true);
    };

    if (document.visibilityState !== 'hidden') {
      startHeartbeat();
    } else {
      isPausedRef.current = true;
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pagehide', handleUnload);
    window.addEventListener('beforeunload', handleUnload);

    return () => {
      stopHeartbeat();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pagehide', handleUnload);
      window.removeEventListener('beforeunload', handleUnload);
    };
  }, [courseSlug, enqueueEvent, flushEvents]);

  useEffect(() => {
    if (!courseSlug) {
      return;
    }

    const currentPath = pathnameRef.current;
    if (lastTrackedPathRef.current === currentPath) {
      return;
    }

    lastTrackedPathRef.current = currentPath;
    enqueueEvent('access');
    flushEvents();
  }, [courseSlug, pathname, enqueueEvent, flushEvents]);

  return (
    <AnalyticsContext.Provider value={analyticsValue}>
      {children}
    </AnalyticsContext.Provider>
  );
}
