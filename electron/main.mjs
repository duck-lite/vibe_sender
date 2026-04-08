import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_PROFESSORS = [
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
    createdAt: Date.now(),
    updatedAt: Date.now(),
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
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

const DEFAULT_TIMELINE_EVENTS = [
  {
    id: 'timeline-alice-note',
    professorId: 'seed-alice-wang',
    type: 'Note',
    title: 'Shortlist for first contact',
    description: 'Collect her latest paper and prepare a concise explanation of my 3D vision background.',
    eventDate: '2026-04-08',
    createdAt: Date.now(),
  },
  {
    id: 'timeline-bob-outreach',
    professorId: 'seed-bob-smith',
    type: 'Initial Outreach',
    title: 'Sent first outreach email',
    description: 'Included CV, transcript, and a short paragraph about embodied manipulation work.',
    eventDate: '2026-04-01',
    createdAt: Date.now(),
  },
];

const DEFAULT_TEMPLATES = [
  {
    id: 'template-first-outreach',
    name: 'First Outreach',
    description: 'A concise first-contact email for a professor you have not contacted before.',
    subject: 'Prospective student interested in {{research_area}} for {{application_season}}',
    body:
      'Dear {{prof_name}},\n\n' +
      'My name is [Your Name], and I am currently a computer science student preparing applications for {{application_season}}. ' +
      'I have been following your group at {{school}}, especially your work in {{research_area}}.\n\n' +
      'My recent work focuses on [brief summary of your project or background], which I believe aligns well with your lab. ' +
      'If appropriate, I would be grateful for the chance to introduce myself and learn whether you are considering new students for the coming cycle.\n\n' +
      'I have attached my CV and a brief summary of my recent projects for reference. Thank you for your time.\n\n' +
      'Best regards,\n[Your Name]',
    variables: ['prof_name', 'school', 'research_area', 'application_season'],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    id: 'template-follow-up',
    name: 'Follow-Up',
    description: 'A short and polite follow-up after an initial outreach.',
    subject: 'Following up on my previous email regarding {{research_area}}',
    body:
      'Dear {{prof_name}},\n\n' +
      'I hope you are doing well. I am following up on my previous message about my interest in your work at {{school}} in {{research_area}}.\n\n' +
      'I understand that you may be very busy, so I wanted to briefly reiterate my interest and share that I would still be grateful for any guidance on whether you are considering students for {{application_season}}.\n\n' +
      'Thank you again for your time.\n\n' +
      'Best regards,\n[Your Name]',
    variables: ['prof_name', 'school', 'research_area', 'application_season'],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
];

const SEND_GUARD = {
  recipientFailureWindowMs: 30 * 60 * 1000,
  globalFailureWindowMs: 15 * 60 * 1000,
  globalFailureThreshold: 3,
  globalCooldownMs: 30 * 60 * 1000,
};

function createMaskedHint(secret) {
  if (!secret) {
    return '';
  }

  if (secret.length <= 4) {
    return '*'.repeat(secret.length);
  }

  return `${'*'.repeat(Math.max(0, secret.length - 4))}${secret.slice(-4)}`;
}

function getActionableFailures(logs, now) {
  return logs.filter(
    (log) =>
      log.status === 'failed' &&
      !log.guardBlocked &&
      typeof log.createdAt === 'number' &&
      now - log.createdAt <= SEND_GUARD.globalFailureWindowMs,
  );
}

function ensureSendAllowed(store, payload) {
  const now = Date.now();
  const realFailures = store.sendLogs.filter((log) => log.status === 'failed' && !log.guardBlocked);
  const recentRecipientFailure = realFailures.find(
    (log) => log.to === payload.to && now - log.createdAt <= SEND_GUARD.recipientFailureWindowMs,
  );

  if (recentRecipientFailure) {
    throw new Error(
      `Sending to ${payload.to} is temporarily blocked because a recent attempt failed. Review the account or recipient information before retrying.`,
    );
  }

  const recentGlobalFailures = getActionableFailures(store.sendLogs, now);
  if (recentGlobalFailures.length >= SEND_GUARD.globalFailureThreshold) {
    const latestFailureAt = Math.max(...recentGlobalFailures.map((log) => log.createdAt));
    if (now - latestFailureAt <= SEND_GUARD.globalCooldownMs) {
      throw new Error(
        'Sending is temporarily paused because several recent email attempts failed. Wait before retrying to avoid repeated bad sends.',
      );
    }
  }
}

async function getSecretKeyPath() {
  const userData = app.getPath('userData');
  await mkdir(userData, { recursive: true });
  return path.join(userData, 'mail-secret.key');
}

async function getSecretKey() {
  const secretPath = await getSecretKeyPath();

  try {
    const existing = await readFile(secretPath, 'utf8');
    return Buffer.from(existing, 'base64');
  } catch {
    const key = crypto.randomBytes(32);
    await writeFile(secretPath, key.toString('base64'), 'utf8');
    return key;
  }
}

async function encryptSecret(secret) {
  const key = await getSecretKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(secret, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();

  return {
    iv: iv.toString('base64'),
    tag: tag.toString('base64'),
    content: encrypted.toString('base64'),
  };
}

async function decryptSecret(payload) {
  const key = await getSecretKey();
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    key,
    Buffer.from(payload.iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(payload.tag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(payload.content, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

function createWindow() {
  const window = new BrowserWindow({
    width: 1560,
    height: 980,
    minWidth: 1200,
    minHeight: 760,
    backgroundColor: '#fcfbf8',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  if (devServerUrl) {
    window.loadURL(devServerUrl);
  } else {
    window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

function getStorePath() {
  return path.join(app.getPath('userData'), 'vibe-data.json');
}

async function ensureStore() {
  const storePath = getStorePath();
  await mkdir(path.dirname(storePath), { recursive: true });

  try {
    const raw = await readFile(storePath, 'utf8');
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.professors)) {
      throw new Error('Invalid store file');
    }
    if (!Array.isArray(parsed.timelineEvents)) {
      parsed.timelineEvents = DEFAULT_TIMELINE_EVENTS;
      await writeFile(storePath, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (!Array.isArray(parsed.templates)) {
      parsed.templates = DEFAULT_TEMPLATES;
      await writeFile(storePath, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (!Array.isArray(parsed.drafts)) {
      parsed.drafts = [];
      await writeFile(storePath, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (!Array.isArray(parsed.mailAccounts)) {
      parsed.mailAccounts = [];
      await writeFile(storePath, JSON.stringify(parsed, null, 2), 'utf8');
    }
    if (!Array.isArray(parsed.sendLogs)) {
      parsed.sendLogs = [];
      await writeFile(storePath, JSON.stringify(parsed, null, 2), 'utf8');
    }
    return parsed;
  } catch {
    const initial = {
      version: 3,
      professors: DEFAULT_PROFESSORS,
      timelineEvents: DEFAULT_TIMELINE_EVENTS,
      templates: DEFAULT_TEMPLATES,
      drafts: [],
      mailAccounts: [],
      sendLogs: [],
    };
    await writeFile(storePath, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
}

async function saveStore(store) {
  await writeFile(getStorePath(), JSON.stringify(store, null, 2), 'utf8');
}

function filterProfessors(professors, filters = {}) {
  const query = String(filters.query ?? '').trim().toLowerCase();

  return professors
    .filter((professor) => (filters.includeDeleted ? true : !professor.deletedAt))
    .filter((professor) => {
      if (!query) {
        return true;
      }

      return [
        professor.name,
        professor.title,
        professor.school,
        professor.email,
        professor.country,
        professor.researchArea,
        professor.applicationSeason,
        professor.notes,
        professor.tags.join(' '),
      ]
        .join(' ')
        .toLowerCase()
        .includes(query);
    })
    .sort((left, right) => right.updatedAt - left.updatedAt);
}

function normalizeDraft(draft) {
  return {
    ...draft,
    name: draft.name.trim(),
    title: draft.title.trim(),
    school: draft.school.trim(),
    email: draft.email.trim(),
    country: draft.country.trim(),
    researchArea: draft.researchArea.trim(),
    applicationSeason: draft.applicationSeason.trim(),
    notes: draft.notes.trim(),
    tags: Array.isArray(draft.tags) ? draft.tags.map((tag) => tag.trim()).filter(Boolean) : [],
  };
}

ipcMain.handle('system:get-runtime-info', async () => ({
  platform: process.platform,
  storageMode: 'desktop-json',
  version: app.getVersion(),
}));

ipcMain.handle('professors:list', async (_event, filters) => {
  const store = await ensureStore();
  return filterProfessors(store.professors, filters);
});

ipcMain.handle('professors:create', async (_event, draft) => {
  const store = await ensureStore();
  const now = Date.now();
  const record = {
    id: crypto.randomUUID(),
    ...normalizeDraft(draft),
    createdAt: now,
    updatedAt: now,
  };
  store.professors.unshift(record);
  await saveStore(store);
  return record;
});

ipcMain.handle('professors:update', async (_event, id, draft) => {
  const store = await ensureStore();
  const now = Date.now();
  const normalized = normalizeDraft(draft);
  store.professors = store.professors.map((professor) =>
    professor.id === id ? { ...professor, ...normalized, updatedAt: now } : professor,
  );
  await saveStore(store);
  return store.professors.find((professor) => professor.id === id) ?? null;
});

ipcMain.handle('professors:trash', async (_event, id) => {
  const store = await ensureStore();
  const now = Date.now();
  store.professors = store.professors.map((professor) =>
    professor.id === id ? { ...professor, deletedAt: now, updatedAt: now } : professor,
  );
  await saveStore(store);
  return store.professors.find((professor) => professor.id === id) ?? null;
});

ipcMain.handle('professors:restore', async (_event, id) => {
  const store = await ensureStore();
  const now = Date.now();
  store.professors = store.professors.map((professor) =>
    professor.id === id ? { ...professor, deletedAt: undefined, updatedAt: now } : professor,
  );
  await saveStore(store);
  return store.professors.find((professor) => professor.id === id) ?? null;
});

ipcMain.handle('professors:purge', async (_event, id) => {
  const store = await ensureStore();
  store.professors = store.professors.filter((professor) => professor.id !== id);
  store.timelineEvents = store.timelineEvents.filter((event) => event.professorId !== id);
  await saveStore(store);
});

ipcMain.handle('timeline:list', async (_event, professorId) => {
  const store = await ensureStore();
  return store.timelineEvents
    .filter((event) => event.professorId === professorId)
    .sort((left, right) => {
      const dateCompare = right.eventDate.localeCompare(left.eventDate);
      return dateCompare !== 0 ? dateCompare : right.createdAt - left.createdAt;
    });
});

ipcMain.handle('timeline:create', async (_event, draft) => {
  const store = await ensureStore();
  const record = {
    id: crypto.randomUUID(),
    ...draft,
    createdAt: Date.now(),
  };
  store.timelineEvents.unshift(record);
  await saveStore(store);
  return record;
});

ipcMain.handle('templates:list', async () => {
  const store = await ensureStore();
  return store.templates.sort((left, right) => right.updatedAt - left.updatedAt);
});

ipcMain.handle('drafts:list', async () => {
  const store = await ensureStore();
  return store.drafts.sort((left, right) => right.updatedAt - left.updatedAt);
});

ipcMain.handle('drafts:save', async (_event, id, input) => {
  const store = await ensureStore();
  const now = Date.now();

  if (id) {
    store.drafts = store.drafts.map((draft) =>
      draft.id === id
        ? {
            ...draft,
            ...input,
            updatedAt: now,
          }
        : draft,
    );
    await saveStore(store);
    return store.drafts.find((draft) => draft.id === id) ?? null;
  }

  const record = {
    id: crypto.randomUUID(),
    ...input,
    createdAt: now,
    updatedAt: now,
  };
  store.drafts.unshift(record);
  await saveStore(store);
  return record;
});

ipcMain.handle('mail-accounts:list', async () => {
  const store = await ensureStore();
  return store.mailAccounts
    .map((account) => ({
      id: account.id,
      provider: '163',
      email: account.email,
      displayName: account.displayName,
      smtpHost: account.smtpHost,
      smtpPort: account.smtpPort,
      secure: account.secure,
      isDefault: account.isDefault,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      authCodeHint: account.authCodeHint,
    }))
    .sort((left, right) => Number(right.isDefault) - Number(left.isDefault) || right.updatedAt - left.updatedAt);
});

ipcMain.handle('mail-accounts:save', async (_event, id, input) => {
  const store = await ensureStore();
  const now = Date.now();
  const encryptedSecret = await encryptSecret(input.authorizationCode);

  if (input.isDefault) {
    store.mailAccounts = store.mailAccounts.map((account) => ({ ...account, isDefault: false }));
  }

  if (id) {
    store.mailAccounts = store.mailAccounts.map((account) =>
      account.id === id
        ? {
            ...account,
            email: input.email.trim(),
            displayName: input.displayName.trim(),
            smtpHost: input.smtpHost.trim(),
            smtpPort: Number(input.smtpPort),
            secure: Boolean(input.secure),
            isDefault: Boolean(input.isDefault),
            authCodeHint: createMaskedHint(input.authorizationCode),
            encryptedSecret,
            updatedAt: now,
          }
        : account,
    );
    await saveStore(store);
    return store.mailAccounts
      .map((account) => ({
        id: account.id,
        provider: '163',
        email: account.email,
        displayName: account.displayName,
        smtpHost: account.smtpHost,
        smtpPort: account.smtpPort,
        secure: account.secure,
        isDefault: account.isDefault,
        createdAt: account.createdAt,
        updatedAt: account.updatedAt,
        authCodeHint: account.authCodeHint,
      }))
      .find((account) => account.id === id);
  }

  const record = {
    id: crypto.randomUUID(),
    provider: '163',
    email: input.email.trim(),
    displayName: input.displayName.trim(),
    smtpHost: input.smtpHost.trim(),
    smtpPort: Number(input.smtpPort),
    secure: Boolean(input.secure),
    isDefault: Boolean(input.isDefault),
    authCodeHint: createMaskedHint(input.authorizationCode),
    encryptedSecret,
    createdAt: now,
    updatedAt: now,
  };
  store.mailAccounts.unshift(record);
  await saveStore(store);
  return {
    id: record.id,
    provider: '163',
    email: record.email,
    displayName: record.displayName,
    smtpHost: record.smtpHost,
    smtpPort: record.smtpPort,
    secure: record.secure,
    isDefault: record.isDefault,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    authCodeHint: record.authCodeHint,
  };
});

ipcMain.handle('mail:logs', async () => {
  const store = await ensureStore();
  return store.sendLogs.sort((left, right) => right.createdAt - left.createdAt);
});

ipcMain.handle('mail:send', async (_event, payload) => {
  const store = await ensureStore();
  const account = store.mailAccounts.find((record) => record.id === payload.accountId);
  if (!account) {
    throw new Error('Mail account not found.');
  }

  try {
    ensureSendAllowed(store, payload);
  } catch (guardError) {
    store.sendLogs.unshift({
      id: crypto.randomUUID(),
      accountId: account.id,
      to: payload.to,
      subject: payload.subject,
      status: 'failed',
      errorMessage: guardError instanceof Error ? guardError.message : String(guardError),
      guardBlocked: true,
      createdAt: Date.now(),
    });
    await saveStore(store);
    throw guardError;
  }

  const authorizationCode = await decryptSecret(account.encryptedSecret);
  const transporter = nodemailer.createTransport({
    host: account.smtpHost,
    port: account.smtpPort,
    secure: account.secure,
    auth: {
      user: account.email,
      pass: authorizationCode,
    },
  });

  try {
    await transporter.sendMail({
      from: account.displayName
        ? `"${account.displayName}" <${account.email}>`
        : account.email,
      to: payload.to,
      subject: payload.subject,
      text: payload.body,
    });

    store.sendLogs.unshift({
      id: crypto.randomUUID(),
      accountId: account.id,
      to: payload.to,
      subject: payload.subject,
      status: 'success',
      createdAt: Date.now(),
    });
    await saveStore(store);
    return { ok: true };
  } catch (error) {
    store.sendLogs.unshift({
      id: crypto.randomUUID(),
      accountId: account.id,
      to: payload.to,
      subject: payload.subject,
      status: 'failed',
      errorMessage: error instanceof Error ? error.message : String(error),
      createdAt: Date.now(),
    });
    await saveStore(store);
    throw error;
  }
});

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
