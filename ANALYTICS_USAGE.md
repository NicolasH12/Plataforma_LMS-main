# Analytics Integration Guide

## Overview

El `AnalyticsProvider` ahora captura y registra automáticamente todos los eventos de actividad del usuario en la tabla `UserActivityStat`. Los datos se sincronizan cada 30 segundos (heartbeat) y cuando ocurren eventos específicos.

## Campos capturados

| Campo              | Descripción                        | Fuente                     |
| ------------------ | ---------------------------------- | -------------------------- |
| `totalTimeSecond`  | Tiempo total en segundos           | Heartbeat cada 30s         |
| `sessionCount`     | Número de sesiones únicas          | IDs de sesión únicos       |
| `activityCount`    | Actividades visitadas en la sesión | Cambios de ruta            |
| `completedCount`   | Actividades completadas            | `trackActivityCompleted()` |
| `forumPosts`       | Posts en foros                     | `trackForumPost()`         |
| `submissionsCount` | Entregas realizadas                | `trackSubmission()`        |
| `lastAccessAt`     | Último acceso                      | Timestamp de eventos       |

## Uso en componentes

### 1. Trackear completación de actividad

```tsx
'use client';

import { useAnalytics } from '@/components/AnalyticsProvider';

export function ActivitySubmit() {
  const { trackActivityCompleted } = useAnalytics();

  const handleComplete = async (activityId: string) => {
    // Lógica de completación...
    trackActivityCompleted(activityId);
  };

  return (
    <button onClick={() => handleComplete(activityId)}>
      Marcar como completado
    </button>
  );
}
```

### 2. Trackear post en foro

```tsx
'use client';

import { useAnalytics } from '@/components/AnalyticsProvider';

export function ForumPostForm() {
  const { trackForumPost } = useAnalytics();

  const handleSubmitPost = async (content: string) => {
    // Crear post...
    trackForumPost();
  };

  return <button onClick={() => handleSubmitPost(content)}>Publicar</button>;
}
```

### 3. Trackear entrega (submission)

```tsx
'use client';

import { useAnalytics } from '@/components/AnalyticsProvider';

export function SubmissionForm() {
  const { trackSubmission } = useAnalytics();

  const handleSubmit = async (data: any) => {
    // Crear entrega...
    trackSubmission();
  };

  return (
    <button onClick={() => handleSubmit(formData)}>Enviar actividad</button>
  );
}
```

## Flujo de datos

1. **Cliente** (`AnalyticsProvider`): Captura eventos (heartbeat, access, completación, etc.)
2. **Cliente**: Cola eventos en memoria y los envía cada 30s o cuando ocurren eventos específicos
3. **Servidor** (`/api/access-log`):
   - Procesa `access` events → `AccessLog` table (registro de qué se accedió)
   - Procesa otros eventos → `UserActivityStat` table (estadísticas agregadas por periodo)
4. **Analytics Dashboard**: Lee datos de `UserActivityStat` para mostrar gráficas

## Datos enviados al servidor

Cada evento contiene:

```json
{
  "courseSlug": "python-101",
  "activityId": "activity-xyz",
  "pathname": "/courses/python-101/lesson-1",
  "sessionId": "session-uuid",
  "eventType": "heartbeat|access|activityCompleted|forumPost|submission",
  "timestamp": "2025-07-24T10:30:00Z",
  "activityCount": 3
}
```

## Período de agrupación

Los datos se agrupan **por semana** (lunes a domingo en UTC):

- `periodStart`: Lunes 00:00 UTC
- `periodEnd`: Domingo 23:59 UTC
