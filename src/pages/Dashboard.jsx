import { Link } from 'react-router-dom';
import { loadAttempts } from '../api/history.js';

export default function Dashboard() {
  const attempts = loadAttempts();
  if (attempts.length === 0) {
    return <main className="page"><h1>My progress</h1><p className="empty">You haven't taken a test yet. <Link to="/">Choose an exam</Link> and start a quiz to see your accuracy by topic here.</p></main>;
  }

  const topics = {};
  attempts.forEach((a) => a.items.forEach((i) => {
    topics[i.topic] ||= { topic: i.topic, total: 0, correct: 0 };
    topics[i.topic].total += 1;
    if (i.status === 'correct') topics[i.topic].correct += 1;
  }));
  const list = Object.values(topics).sort((a, b) => a.correct / a.total - b.correct / b.total);

  return (
    <main className="page">
      <h1>My progress</h1>
      <h2>Accuracy by topic</h2>
      <p className="muted">Weakest topics first.</p>
      <ul className="bars">
        {list.map((t) => (
          <li key={t.topic}>
            <span>{t.topic}</span>
            <span className="bar" role="img" aria-label={`${Math.round((t.correct / t.total) * 100)} percent`}><i style={{ width: `${(t.correct / t.total) * 100}%` }} /></span>
            <span className="muted small">{Math.round((t.correct / t.total) * 100)}%</span>
          </li>
        ))}
      </ul>

      <h2>Past attempts</h2>
      <ul className="test-list">
        {attempts.map((a) => (
          <li key={a.attemptId}>
            <div>
              <strong>{a.title}</strong>
              <div className="muted small">{new Date(a.submittedAt).toLocaleString()} · {a.score}/{a.maxScore}</div>
            </div>
            <Link className="btn ghost" to={`/result/${a.attemptId}`}>Review</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
