import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { saveAttempt } from '../api/history.js';
import Bubble from '../components/Bubble.jsx';
import { Loading, ErrorNote } from '../components/Loading.jsx';

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function TestPlayer() {
  const { id } = useParams();
  const nav = useNavigate();
  const saveKey = `paperwork:progress:${id}`;
  const [test, setTest] = useState(null);
  const [error, setError] = useState(null);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [flagged, setFlagged] = useState({});
  const [timeSpent, setTimeSpent] = useState({});
  const [left, setLeft] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const submitted = useRef(false);

  useEffect(() => {
    api.getTest(id).then((t) => {
      setTest(t);
      let saved = null;
      try { saved = JSON.parse(localStorage.getItem(saveKey)); } catch { /* ignore */ }
      if (saved) {
        setAnswers(saved.answers || {}); setFlagged(saved.flagged || {}); setTimeSpent(saved.timeSpent || {});
        setIdx(saved.idx || 0);
        setLeft(Math.max(0, Math.round((saved.endsAt - Date.now()) / 1000)));
      } else {
        setLeft(t.durationMin * 60);
      }
    }).catch(setError);
  }, [id, saveKey]);

  // Display countdown. The server must enforce the real deadline once attempts are stored there.
  const started = left !== null;
  useEffect(() => {
    if (!started) return undefined;
    const t = setInterval(() => setLeft((v) => Math.max(0, v - 1)), 1000);
    return () => clearInterval(t);
  }, [started]);

  // Time spent on the current question
  useEffect(() => {
    if (!test) return undefined;
    const qid = test.questions[idx].id;
    const t = setInterval(() => setTimeSpent((s) => ({ ...s, [qid]: (s[qid] || 0) + 1 })), 1000);
    return () => clearInterval(t);
  }, [test, idx]);

  // Autosave so a refresh can resume
  useEffect(() => {
    if (!test || left === null || submitted.current) return;
    try {
      localStorage.setItem(saveKey, JSON.stringify({ answers, flagged, timeSpent, idx, endsAt: Date.now() + left * 1000 }));
    } catch { /* storage blocked */ }
  }, [answers, flagged, idx, test, saveKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = useCallback(async () => {
    if (submitted.current) return;
    submitted.current = true; setSubmitting(true);
    try {
      const result = await api.submitAttempt(id, answers, timeSpent);
      saveAttempt(result);
      localStorage.removeItem(saveKey);
      nav(`/result/${result.attemptId}`, { replace: true });
    } catch (e) {
      submitted.current = false; setSubmitting(false); setError(e);
    }
  }, [answers, timeSpent, id, nav, saveKey]);

  useEffect(() => { if (left === 0 && test) submit(); }, [left, test, submit]);

  const counts = useMemo(() => {
    if (!test) return { answered: 0, flagged: 0 };
    return { answered: Object.keys(answers).length, flagged: Object.values(flagged).filter(Boolean).length };
  }, [answers, flagged, test]);

  if (error) return <main className="page"><ErrorNote error={error} /></main>;
  if (!test || left === null) return <main className="page"><Loading text="Loading test…" /></main>;

  const q = test.questions[idx];
  const pick = (optId) => setAnswers((a) => ({ ...a, [q.id]: optId }));
  const stateFor = (qq, i) => (i === idx ? 'current' : flagged[qq.id] ? 'flag' : answers[qq.id] !== undefined ? 'filled' : 'idle');

  return (
    <div className="player">
      <header className="player-top">
        <strong>{test.title}</strong>
        <span className={`timer ${left < 60 ? 'low' : ''}`} role="timer" aria-label="Time left">{fmt(left)}</span>
      </header>

      <main className="player-main">
        <p className="muted small">{q.section} · {q.topic} · Question {idx + 1} of {test.questions.length}</p>
        <p className="qtext">{q.text}</p>
        <div role="radiogroup" aria-label="Answer options">
          {q.options.map((o, i) => (
            <div className="opt-row" key={o.id}>
              <Bubble label={'ABCDE'[i]} state={answers[q.id] === o.id ? 'filled' : 'idle'} onClick={() => pick(o.id)} />
              <button className="opt-text" onClick={() => pick(o.id)}>{o.text}</button>
            </div>
          ))}
        </div>

        <div className="player-actions">
          <button className="btn ghost" disabled={idx === 0} onClick={() => setIdx(idx - 1)}>Previous</button>
          <button className="btn ghost" onClick={() => setAnswers((a) => { const next = { ...a }; delete next[q.id]; return next; })}>Clear answer</button>
          <button className="btn ghost" onClick={() => setFlagged((f) => ({ ...f, [q.id]: !f[q.id] }))}>{flagged[q.id] ? 'Remove flag' : 'Flag for review'}</button>
          <button className="btn" disabled={idx === test.questions.length - 1} onClick={() => setIdx(idx + 1)}>Save and next</button>
        </div>
      </main>

      <aside className="palette" aria-label="Question palette">
        <div className="palette-grid">
          {test.questions.map((qq, i) => (
            <Bubble key={qq.id} label={i + 1} state={stateFor(qq, i)} onClick={() => setIdx(i)} title={`Question ${i + 1}`} />
          ))}
        </div>
        <ul className="legend small">
          <li><Bubble label="" state="filled" disabled /> Answered ({counts.answered})</li>
          <li><Bubble label="" state="idle" disabled /> Not answered ({test.questions.length - counts.answered})</li>
          <li><Bubble label="" state="flag" disabled /> Flagged ({counts.flagged})</li>
        </ul>
        {!confirming ? (
          <button className="btn block" onClick={() => setConfirming(true)}>Submit test</button>
        ) : (
          <div className="confirm">
            <p className="small">{test.questions.length - counts.answered} unanswered. Submit now?</p>
            <button className="btn block" disabled={submitting} onClick={submit}>{submitting ? 'Submitting…' : 'Yes, submit'}</button>
            <button className="btn ghost block" onClick={() => setConfirming(false)}>Keep working</button>
          </div>
        )}
      </aside>
    </div>
  );
}
