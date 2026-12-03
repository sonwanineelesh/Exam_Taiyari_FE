import * as mock from './mockData.js';

const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');
const delay = (v) => new Promise((r) => setTimeout(() => r(v), 150));
const EXAMS_CACHE_MS = 60_000;
let cachedExams;
let cachedExamsAt = 0;
let examsRequest;

async function http(path, options) {
  const headers = new Headers(options?.headers);
  if (options?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const res = await fetch(`${API_BASE_URL}/api${path}`, { ...options, headers });
  if (!res.ok) throw new Error(`Request failed (${res.status}) for ${path}`);
  return res.json();
}

function normalizeExam(exam) {
  return {
    ...exam,
    body: exam.body ?? exam.conductingBody ?? '',
    stages: exam.stages?.map((stage) => ({
      ...stage,
      sections: stage.sections ?? [],
    })) ?? [],
  };
}

/*
 * Backend API contract:
 *  GET  /api/exams                      -> [{slug,name,body,category,minAge,maxAge,description}]
 *  GET  /api/updates                    -> [{id,slug,title,sourceUrl,publishedAt,categories}]
 *  GET  /api/updates/{slug}             -> {id,slug,title,publishedAt,categories,facts:[{sectionTitle,label,value}]}
 *  GET  /api/exams/{slug}               -> exam + stages[] + sections[]
 *  GET  /api/exams/{slug}/syllabus      -> [{title, children:[...]}]
 *  GET  /api/exams/{slug}/tests         -> [{id,type,title,durationMin,questionCount}]
 *  GET  /api/exams/{slug}/papers        -> [{id,year,shift}]
 *  GET  /api/tests/{id}                 -> {id,title,durationMin,marksPerQ,negativeMarking,
 *                                           questions:[{id,section,topic,text,options:[{id,text}]}]}
 *  POST /api/tests/{id}/attempts        -> body {answers:{qid:optionId}, timeSpent:{qid:sec}}
 *                                          returns the same shape as buildResult() below
 *  Correct answers must NOT be sent with GET /api/tests/{id}; grading happens on the server.
 */

export const api = {
  async getExams() {
    if (cachedExams && Date.now() - cachedExamsAt < EXAMS_CACHE_MS) return cachedExams;
    if (examsRequest) return examsRequest;

    examsRequest = (USE_MOCK ? delay(mock.exams) : http('/exams').then((exams) => exams.map(normalizeExam)))
      .then((exams) => {
        cachedExams = exams;
        cachedExamsAt = Date.now();
        return exams;
      })
      .finally(() => { examsRequest = null; });
    return examsRequest;
  },
  async getUpdates() {
    return http('/updates');
  },
  async getUpdate(slug) {
    return http(`/updates/${encodeURIComponent(slug)}`);
  },
  async getExam(slug) {
    if (!USE_MOCK) return http(`/exams/${slug}`).then(normalizeExam);
    const e = mock.exams.find((x) => x.slug === slug);
    if (!e) throw new Error('Exam not found');
    return delay(normalizeExam(e));
  },
  async getSyllabus(slug) {
    return USE_MOCK ? delay(mock.syllabus[slug] || []) : http(`/exams/${slug}/syllabus`);
  },
  async getTests(slug) {
    if (!USE_MOCK) return http(`/exams/${slug}/tests`);
    return delay(mock.tests.map((t) => ({ id: t.id, type: t.type, title: t.title, durationMin: t.durationMin, questionCount: t.questionIds.length })));
  },
  async getPapers(slug) {
    return USE_MOCK ? delay([]) : http(`/exams/${slug}/papers`);
  },
  async getTest(id) {
    if (!USE_MOCK) return http(`/tests/${id}`);
    const t = mock.tests.find((x) => x.id === id);
    if (!t) throw new Error('Test not found');
    const qs = t.questionIds.map((qid) => mock.questions.find((x) => x.id === qid))
      .map(({ correctIndex, explanation, ...rest }) => ({ ...rest, options: rest.options.map((text, i) => ({ id: i, text })) }));
    return delay({ id: t.id, title: t.title, durationMin: t.durationMin, marksPerQ: t.marksPerQ, negativeMarking: t.negativeMarking, questions: qs });
  },
  async submitAttempt(testId, answers, timeSpent) {
    if (!USE_MOCK) return http(`/tests/${testId}/attempts`, { method: 'POST', body: JSON.stringify({ answers, timeSpent }) });
    return delay(buildResult(testId, answers, timeSpent));
  },
};

// Mock-only grading. The real backend returns this same shape.
function buildResult(testId, answers, timeSpent) {
  const t = mock.tests.find((x) => x.id === testId);
  const items = t.questionIds.map((qid) => {
    const q = mock.questions.find((x) => x.id === qid);
    const picked = answers[qid];
    const status = picked === undefined ? 'skipped' : picked === q.correctIndex ? 'correct' : 'wrong';
    return {
      id: q.id, section: q.section, topic: q.topic, text: q.text, options: q.options,
      correctIndex: q.correctIndex, pickedIndex: picked ?? null, status,
      explanation: q.explanation, timeSpent: timeSpent[qid] || 0,
    };
  });
  const correct = items.filter((i) => i.status === 'correct').length;
  const wrong = items.filter((i) => i.status === 'wrong').length;
  const score = correct * t.marksPerQ - wrong * t.negativeMarking;
  return {
    attemptId: `${testId}-${Date.now()}`, testId, title: t.title, submittedAt: new Date().toISOString(),
    score, maxScore: items.length * t.marksPerQ, correct, wrong, skipped: items.length - correct - wrong, items,
  };
}
