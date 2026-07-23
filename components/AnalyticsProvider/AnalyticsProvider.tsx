'use client';

import { ReactNode, useCallback, useEffect, useRef } from 'react';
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
  eventType: 'heartbeat' | 'pause' | 'resume' | 'final';
  timestamp: string;
};

const HEARTBEAT_INTERVAL_MS = 30000;
const startedCourseSessions = new Set<string>();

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
  const trackingStartedRef = useRef(false);
  const isPausedRef = useRef(false);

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
    (eventType: AccessLogEvent['eventType']) => {
      queuedEventsRef.current.push({
        courseSlug,
        activityId: activityIdRef.current,
        pathname: pathnameRef.current,
        sessionId: sessionIdRef.current,
        eventType,
        timestamp: new Date().toISOString(),
      });
    },
    [courseSlug],
  );

  const flushEvents = useCallback((useBeacon = false) => {
    if (!queuedEventsRef.current.length) {
      return;
    }

    const eventsToSend = queuedEventsRef.current.splice(0);
    sendAccessLog(eventsToSend, useBeacon);
  }, []);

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

    const scheduleFirstHeartbeat = () => {
      if (startedCourseSessions.has(courseSlug)) {
        return;
      }

      startedCourseSessions.add(courseSlug);
      enqueueEvent('heartbeat');
      flushEvents();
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
      startedCourseSessions.delete(courseSlug);
    };

    scheduleFirstHeartbeat();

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

  return <>{children}</>;
}
