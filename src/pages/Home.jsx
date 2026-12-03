import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { ErrorNote } from '../components/Loading.jsx';

export default function Home() {
  const [exams, setExams] = useState(null);
  const [updates, setUpdates] = useState(null);
  const [error, setError] = useState(null);
  const [updatesError, setUpdatesError] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    api.getExams().then(setExams).catch(setError);
    api.getUpdates().then(setUpdates).catch(setUpdatesError);
  }, []);

  const categories = useMemo(() => ['All', ...new Set((exams || []).map((e) => e.category))], [exams]);
  const shown = (exams || []).filter((e) =>
    (category === 'All' || e.category === category) &&
    (e.name + e.body).toLowerCase().includes(query.toLowerCase()));

  return (
    <main className="page">
      <section className="hero">
        <div>
          <h1>Practise on the paper you will actually sit.</h1>
          <p className="lede">Pick an exam to see its pattern and syllabus, then take topic quizzes and full mocks built to match it.</p>
        </div>
      </section>

      <section>
        <div className="toolbar">
          <label className="visually-hidden" htmlFor="q">Search exams</label>
          <input id="q" className="input" placeholder="Search exams, e.g. SSC or banking" value={query} onChange={(e) => setQuery(e.target.value)} />
          <div className="chips" role="group" aria-label="Filter by category">
            {categories.map((c) => (
              <button key={c} className={`chip ${c === category ? 'on' : ''}`} onClick={() => setCategory(c)}>{c}</button>
            ))}
          </div>
        </div>

        {category === 'All' && (
          <section className="updates-section" aria-labelledby="updates-heading">
            <div className="updates-heading">
              <h2 id="updates-heading">Latest exam updates</h2>
            </div>
            {updatesError && <ErrorNote error={updatesError} />}
            <ul className="exam-list updates-list">
              {(updates || []).map((update) => (
                <li key={update.id}>
                  <Link to={`/updates/${encodeURIComponent(update.slug)}`} className="exam-row update-row">
                    <span className="exam-name">{update.title}</span>
                    <span className="exam-body">{update.categories || 'Exam update'}</span>
                    <time className="exam-meta" dateTime={update.publishedAt || undefined}>
                      {update.publishedAt
                        ? new Date(update.publishedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
                        : 'Date unavailable'}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {error && <ErrorNote error={error} />}
        {exams && shown.length === 0 && <p className="empty">No exam matches "{query}". Try a shorter search or clear the category filter.</p>}
        <ul className="exam-list">
          {shown.map((e) => (
            <li key={e.slug}>
              <Link to={`/exams/${e.slug}`} state={{ exam: e }} className="exam-row">
                <span className="exam-name">{e.name}</span>
                <span className="exam-body">{e.body}</span>
                <span className="exam-meta">Age {e.minAge}–{e.maxAge}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
