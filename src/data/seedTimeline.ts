import type { TimelineEvent } from '../types/timeline';

const now = Date.now();

export const INITIAL_TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'timeline-alice-note',
    professorId: 'seed-alice-wang',
    type: 'Note',
    title: 'Shortlist for first contact',
    description: 'Collect her latest paper and prepare a concise explanation of my 3D vision background.',
    eventDate: '2026-04-08',
    createdAt: now,
  },
  {
    id: 'timeline-bob-outreach',
    professorId: 'seed-bob-smith',
    type: 'Initial Outreach',
    title: 'Sent first outreach email',
    description: 'Included CV, transcript, and a short paragraph about embodied manipulation work.',
    eventDate: '2026-04-01',
    createdAt: now - 86400000,
  },
  {
    id: 'timeline-bob-followup',
    professorId: 'seed-bob-smith',
    type: 'Follow-Up',
    title: 'Plan a reminder if no response',
    description: 'If there is still no reply by April 10, send a short follow-up with one updated project link.',
    eventDate: '2026-04-10',
    createdAt: now - 43200000,
  },
];
