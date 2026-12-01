import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import Bubble from '../components/Bubble.jsx';
import { Loading, ErrorNote } from '../components/Loading.jsx';

const DEMO = {
  text: 'Which Article of the Indian Constitution abolishes untouchability?',
  options: ['Article 14', 'Article 15', 'Article 17', 'Article 21'],
  correct: 2,
};

function DemoQuestion() {
  const [picked, setPicked] = useState(null);
  const done = picked !== null;
  return (
    <div className="demo" aria-live="polite">
      <p className="qtext">{DEMO.text}</p>
      <div>
        {DEMO.options.map((o, i) => {
          const state = !done ? 'idle' : i === DEMO.correct ? 'correct' : i === picked ? 'wrong' : 'idle';
          return (
            <div className="opt-row" key={o}>
              <Bubble label={'ABCD'[i]} state={state} disabled={done} onClick={() => setPicked(i)} />
              <span>{o}</span>
            </div>
          );
        })}
      </div>
      <p className="muted small">{done ? (picked === DEMO.correct ? 'Correct. Every quiz here reads this way.' : 'Not quite: the answer is Article 17.') : 'Try it: fill a bubble.'}</p>
    </div>
  );
}

export default function Home() {
  const [exams, setExams] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => { api.getExams().then(setExams).catch(setError); }, []);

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
        <DemoQuestion />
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

        {error && <ErrorNote error={error} />}
        {!exams && !error && <Loading />}
        {exams && shown.length === 0 && <p className="empty">No exam matches "{query}". Try a shorter search or clear the category filter.</p>}
        <ul className="exam-list">
          {shown.map((e) => (
            <li key={e.slug}>
              <Link to={`/exams/${e.slug}`} className="exam-row">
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
