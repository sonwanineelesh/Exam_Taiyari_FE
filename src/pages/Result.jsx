import { Link, useParams } from 'react-router-dom';
import { getAttempt } from '../api/history.js';
import Bubble from '../components/Bubble.jsx';

function topicBreakdown(items) {
  const m = {};
  items.forEach((i) => {
    m[i.topic] ||= { topic: i.topic, total: 0, correct: 0 };
    m[i.topic].total += 1;
    if (i.status === 'correct') m[i.topic].correct += 1;
  });
  return Object.values(m).sort((a, b) => a.correct / a.total - b.correct / b.total);
}

export default function Result() {
  const { attemptId } = useParams();
  const r = getAttempt(attemptId);
  if (!r) return <main className="page"><h1>Result not found</h1><p>This result isn't saved in this browser. <Link to="/">Pick an exam</Link> to take a test.</p></main>;

  const topics = topicBreakdown(r.items);
  return (
    <main className="page">
      <h1>{r.title}</h1>
      <p className="score"><span>{r.score}</span> / {r.maxScore}</p>
      <p className="muted">{r.correct} correct · {r.wrong} wrong · {r.skipped} skipped</p>

      <h2>By topic</h2>
      <ul className="bars">
        {topics.map((t) => (
          <li key={t.topic}>
            <span>{t.topic}</span>
            <span className="bar" role="img" aria-label={`${t.correct} of ${t.total} correct`}><i style={{ width: `${(t.correct / t.total) * 100}%` }} /></span>
            <span className="muted small">{t.correct}/{t.total}</span>
          </li>
        ))}
      </ul>

      <h2>Review answers</h2>
      <ol className="review">
        {r.items.map((it) => (
          <li key={it.id} className={`rev rev-${it.status}`}>
            <p className="muted small">{it.section} · {it.topic} · {it.timeSpent}s · {it.status}</p>
            <p className="qtext">{it.text}</p>
            {it.options.map((o, i) => {
              const state = i === it.correctIndex ? 'correct' : i === it.pickedIndex ? 'wrong' : 'idle';
              return <div className="opt-row" key={o}><Bubble label={'ABCDE'[i]} state={state} disabled /><span>{o}</span></div>;
            })}
            <p className="explain">{it.explanation}</p>
          </li>
        ))}
      </ol>
      <p><Link className="btn" to="/">Back to exams</Link></p>
    </main>
  );
}
