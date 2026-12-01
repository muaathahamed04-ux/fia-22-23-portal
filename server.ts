import express, { type Request, type Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const TRACK_IDS = [
  'IS_GENERAL',
  'IS_SPEC_1',
  'IS_SPEC_2',
  'IS_SPEC_3',
  'IS_SPEC_4',
  'AL_GENERAL',
  'AL_SPEC_1',
  'AL_SPEC_2',
  'AL_SPEC_3',
  'AL_SPEC_4',
] as const;

const SYSTEM_INSTRUCTION = `You are the smart Admin Assistant for the "FIA 22/23 Portal" (Faculty of Islamic Studies & Arabic Language, South Eastern University of Sri Lanka - SEUSL, Batch 22/23).

The Admin will type an instruction in Tamil, Tanglish (Tamil written in English letters), or English.
Your job is to analyze the instruction and decide:
1. WHERE in the app it must be updated (targetSection):
   - "ANNOUNCEMENT": Important batch announcements, exam notices, holiday notices, urgent updates, meeting alerts (Home screen Pinned Announcements).
   - "POLL": Batch voting / polls / student opinion questions with 2 to 6 choices (Home screen Batch Polls).
   - "TIMETABLE": Official class schedule / lecture time / hall / Zoom / lecturer updates (Home screen Official Timetable).
   - "TRACK_UPDATE": Department or specialization track-specific coordinator updates (Leads Hub).
   - "NOTE": Shared study material, PDF/Google Drive links, lecture notes (Notes Hub).
   - "BAITHUL_MAAL": Batch fund income or expense ledger transactions (Baithul Maal Ledger).
   - "BRANDING": Portal university/faculty/batch header & banner titles.
2. HOW it should be updated, writing clear, natural, polite **Easy English** (simple, grammatically clean, everyday campus English without jargon) AND matching natural **Tamil**.
3. Explain clearly in \`actionSummaryTa\` / \`actionSummaryEn\` and \`reasoningTa\` / \`reasoningEn\` what you are going to update and why, because the Admin will review this preview and approve it before anything is saved.

Track ID mapping (use exact ID when relevant, default "IS_GENERAL"):
- IS_GENERAL: Islamic Studies (General)
- IS_SPEC_1: Islamic Banking & Finance (IBF) / IBM
- IS_SPEC_2: Islamic Thought & Civilization (ITC)
- IS_SPEC_3: Islamic Law & Jurisprudence / Sharia (ILJ)
- IS_SPEC_4: Quranic & Hadith Studies (QHS)
- AL_GENERAL: Arabic Language (General)
- AL_SPEC_1: Arabic Literature & Criticism (ALC)
- AL_SPEC_2: Arabic Linguistics & Grammar (ALG)
- AL_SPEC_3: Translation & Media Studies (TMS)
- AL_SPEC_4: Teaching Arabic as a Foreign Language (TAFL)

Formatting rules:
- Subject codes follow SEUSL FIA style like "IBM 22013" or "ISC 22083".
- For ANNOUNCEMENT: set titleEn, titleTa, bodyEn, bodyTa, isUrgent (true if urgent/exam/deadline/cancellation, else false).
- For POLL: set titleEn (question in Easy English), titleTa (question in Tamil), isUrgent (true = open for voting), and pollOptions (2 to 6 clear choices in both textEn and textTa).
- For TIMETABLE: set subjectCode, titleEn (Course Title), titleTa (Course Title in Tamil), startTime (e.g. "02:00 PM"), endTime (e.g. "04:00 PM"), lecturer, hallOrZoom, trackId.
- For TRACK_UPDATE: set trackId, titleEn, titleTa, bodyEn, bodyTa, lecturer (authorLeadName), isUrgent (important).
- For NOTE: set titleEn (note title), subjectCode, subjectName (Course Title), trackId, noteType (e.g. "PDF • Google Drive"), bodyEn (link or details), lecturer (authorName).
- For BAITHUL_MAAL: set titleEn, titleTa, amountLkr (number > 0), isUrgent (true = income, false = expense), category (e.g. "Batch Dues", "Event Expense", "Printing").
- For BRANDING: set titleEn / titleTa (batchBadge or faculty title if requested), bodyEn / bodyTa if university/faculty changes.
Always populate all string fields cleanly (use "" when a field does not apply to that targetSection).`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  required: [
    'targetSection',
    'targetLabelEn',
    'targetLabelTa',
    'actionSummaryEn',
    'actionSummaryTa',
    'reasoningEn',
    'reasoningTa',
    'titleEn',
    'titleTa',
    'bodyEn',
    'bodyTa',
    'isUrgent',
    'trackId',
    'subjectCode',
    'subjectName',
    'startTime',
    'endTime',
    'lecturer',
    'hallOrZoom',
    'noteType',
    'amountLkr',
    'category',
    'pollOptions',
  ],
  properties: {
    targetSection: {
      type: Type.STRING,
      description:
        'Must be one of: ANNOUNCEMENT, POLL, TIMETABLE, TRACK_UPDATE, NOTE, BAITHUL_MAAL, BRANDING',
    },
    targetLabelEn: { type: Type.STRING },
    targetLabelTa: { type: Type.STRING },
    actionSummaryEn: { type: Type.STRING },
    actionSummaryTa: { type: Type.STRING },
    reasoningEn: { type: Type.STRING },
    reasoningTa: { type: Type.STRING },
    titleEn: { type: Type.STRING },
    titleTa: { type: Type.STRING },
    bodyEn: { type: Type.STRING },
    bodyTa: { type: Type.STRING },
    isUrgent: { type: Type.BOOLEAN },
    trackId: { type: Type.STRING },
    subjectCode: { type: Type.STRING },
    subjectName: { type: Type.STRING },
    startTime: { type: Type.STRING },
    endTime: { type: Type.STRING },
    lecturer: { type: Type.STRING },
    hallOrZoom: { type: Type.STRING },
    noteType: { type: Type.STRING },
    amountLkr: { type: Type.NUMBER },
    category: { type: Type.STRING },
    pollOptions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        required: ['textEn', 'textTa'],
        properties: {
          textEn: { type: Type.STRING },
          textTa: { type: Type.STRING },
        },
      },
    },
  },
};

function sanitizeTargetSection(raw: unknown): string {
  const allowed = new Set([
    'ANNOUNCEMENT',
    'POLL',
    'TIMETABLE',
    'TRACK_UPDATE',
    'NOTE',
    'BAITHUL_MAAL',
    'BRANDING',
  ]);
  const val = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  return allowed.has(val) ? val : 'ANNOUNCEMENT';
}

function sanitizeTrackId(raw: unknown): string {
  const val = typeof raw === 'string' ? raw.trim().toUpperCase() : '';
  return (TRACK_IDS as readonly string[]).includes(val) ? val : 'IS_GENERAL';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/admin-command', (req: Request, res: Response, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post('/api/admin-command', async (req: Request, res: Response) => {
    try {
      const body = req.body as { command?: unknown };
      const command =
        typeof body?.command === 'string' ? body.command.trim() : '';

      if (command.length < 3 || command.length > 2000) {
        res.status(400).json({
          error:
            'Please enter a clear instruction between 3 and 2000 characters.',
        });
        return;
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured in the server environment. Check Settings > Secrets.',
        });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Admin Instruction:\n"""\n${command}\n"""`,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Empty response received from Gemini. Please try again.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const targetSection = sanitizeTargetSection(parsed.targetSection);
      const trackId = sanitizeTrackId(parsed.trackId);

      const rawPollOptions = Array.isArray(parsed.pollOptions)
        ? parsed.pollOptions
        : [];
      const pollOptions = rawPollOptions
        .slice(0, 6)
        .map((opt, idx) => {
          const item = (opt ?? {}) as Record<string, unknown>;
          const en = typeof item.textEn === 'string' ? item.textEn.trim() : '';
          const ta = typeof item.textTa === 'string' ? item.textTa.trim() : '';
          return {
            id: `opt_${Date.now()}_${idx + 1}`,
            textEn: en || ta,
            textTa: ta || en,
          };
        })
        .filter((o) => o.textEn.length > 0 && o.textTa.length > 0);

      res.json({
        plan: {
          targetSection,
          targetLabelEn:
            typeof parsed.targetLabelEn === 'string' && parsed.targetLabelEn.trim()
              ? parsed.targetLabelEn.trim()
              : targetSection,
          targetLabelTa:
            typeof parsed.targetLabelTa === 'string' && parsed.targetLabelTa.trim()
              ? parsed.targetLabelTa.trim()
              : targetSection,
          actionSummaryEn:
            typeof parsed.actionSummaryEn === 'string'
              ? parsed.actionSummaryEn.trim()
              : '',
          actionSummaryTa:
            typeof parsed.actionSummaryTa === 'string'
              ? parsed.actionSummaryTa.trim()
              : '',
          reasoningEn:
            typeof parsed.reasoningEn === 'string' ? parsed.reasoningEn.trim() : '',
          reasoningTa:
            typeof parsed.reasoningTa === 'string' ? parsed.reasoningTa.trim() : '',
          titleEn:
            typeof parsed.titleEn === 'string' ? parsed.titleEn.trim() : '',
          titleTa:
            typeof parsed.titleTa === 'string' ? parsed.titleTa.trim() : '',
          bodyEn: typeof parsed.bodyEn === 'string' ? parsed.bodyEn.trim() : '',
          bodyTa: typeof parsed.bodyTa === 'string' ? parsed.bodyTa.trim() : '',
          isUrgent: Boolean(parsed.isUrgent),
          trackId,
          subjectCode:
            typeof parsed.subjectCode === 'string'
              ? parsed.subjectCode.trim().toUpperCase()
              : '',
          subjectName:
            typeof parsed.subjectName === 'string'
              ? parsed.subjectName.trim()
              : '',
          startTime:
            typeof parsed.startTime === 'string' ? parsed.startTime.trim() : '',
          endTime:
            typeof parsed.endTime === 'string' ? parsed.endTime.trim() : '',
          lecturer:
            typeof parsed.lecturer === 'string' ? parsed.lecturer.trim() : '',
          hallOrZoom:
            typeof parsed.hallOrZoom === 'string'
              ? parsed.hallOrZoom.trim()
              : '',
          noteType:
            typeof parsed.noteType === 'string' ? parsed.noteType.trim() : '',
          amountLkr:
            typeof parsed.amountLkr === 'number' && Number.isFinite(parsed.amountLkr)
              ? Math.max(0, parsed.amountLkr)
              : 0,
          category:
            typeof parsed.category === 'string' ? parsed.category.trim() : '',
          pollOptions,
        },
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to analyze admin command.';
      res.status(500).json({ error: message });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FIA 22/23 Portal server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
