import type { Professor } from '../types/professor';

const now = Date.now();

export const INITIAL_PROFESSORS: Professor[] = [
  {
    id: 'seed-alice-wang',
    name: 'Dr. Alice Wang',
    title: 'Assistant Professor',
    school: 'Stanford University',
    email: 'alice.wang@stanford.edu',
    country: 'United States',
    researchArea: 'Computer Vision, 3D Reconstruction',
    applicationSeason: '2026 Fall',
    status: 'Pending',
    tags: ['Dream School', 'Vision'],
    notes: 'Interested in her recent work on dynamic scene reconstruction.',
    followUpDate: '',
    lastContactDate: '',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'seed-bob-smith',
    name: 'Prof. Bob Smith',
    title: 'Professor',
    school: 'MIT',
    email: 'bsmith@mit.edu',
    country: 'United States',
    researchArea: 'Robotics, Embodied AI',
    applicationSeason: '2026 Fall',
    status: 'Contacted',
    tags: ['Robotics', 'Priority'],
    notes: 'Sent initial outreach with CV attached.',
    followUpDate: '2026-04-10',
    lastContactDate: '2026-04-01',
    createdAt: now - 86400000,
    updatedAt: now - 86400000,
  },
];
