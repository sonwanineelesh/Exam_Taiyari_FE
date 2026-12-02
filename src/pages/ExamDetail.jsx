import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import SyllabusTree from '../components/SyllabusTree.jsx';
import { Loading, ErrorNote } from '../components/Loading.jsx';

const TABS = ['Pattern', 'Syllabus', 'Previous papers', 'Practice'];

function Pattern({ exam }) {
  return exam.stages.map((s) => (
    <section key={s.name} className="stage">
      <h3>{s.name}</h3>
      {s.sections.length === 0 ? (
        <p className="empty">The pattern for this stage hasn't been added yet.</p>
      ) : (
        <>
          <p className="muted">
            {s.durationMin} min · {s.totalMarks} marks · {s.negativeMarking ? `${s.negativeMarking} mark deducted per wrong answer` : 'no negative marking'}
          </p>
          <table className="table">
            <thead><tr><th>Section</th><th>Questions</th><th>Marks each</th></tr></thead>
            <tbody>{s.sections.map((x) => (
              <tr key={x.name}><td>{x.name}</td><td>{x.numQuestions}</td><td>{x.marksPerQ}</td></tr>
            ))}</tbody>
          </table>
        </>
      )}
    </section>
  ));
}

export default function ExamDetail() {
  const { slug } = useParams();
  const location = useLocation();
  const [tab, setTab] = useState('Pattern');
  const [exam, setExam] = useState(() => location.state?.exam?.slug === slug ? location.state.exam : null);
  const [tabData, setTabData] = useState({});
  const [tabLoading, setTabLoading] = useState(false);
  const [tabError, setTabError] = useState(null);
  const [retryTab, setRetryTab] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const cachedExam = location.state?.exam;
    if (cachedExam?.slug === slug) {
      setExam(cachedExam);
      setError(null);
      return;
    }

    let active = true;
    setExam(null);
    setError(null);
    api.getExam(slug)
      .then((result) => { if (active) setExam(result); })
      .catch((reason) => { if (active) setError(reason); });
    return () => { active = false; };
  }, [slug]);

  const dataKey = tab === 'Syllabus' ? 'syllabus'
    : tab === 'Practice' ? 'tests'
      : tab === 'Previous papers' ? 'papers' : null;
  const examTabData = tabData[slug] || {};
  const hasTabData = dataKey ? examTabData[dataKey] !== undefined : true;

  useEffect(() => {
    if (!dataKey || hasTabData) {
      setTabLoading(false);
      return;
    }

    let active = true;
    setTabLoading(true);
    setTabError(null);
    const request = dataKey === 'syllabus' ? api.getSyllabus(slug)
      : dataKey === 'tests' ? api.getTests(slug)
        : api.getPapers(slug);
    request
      .then((result) => {
        if (active) setTabData((current) => ({
          ...current,
          [slug]: { ...(current[slug] || {}), [dataKey]: result },
        }));
      })
      .catch((reason) => { if (active) setTabError(reason); })
      .finally(() => { if (active) setTabLoading(false); });
    return () => { active = false; };
  }, [slug, tab, dataKey, hasTabData, retryTab]);

  if (error) return <main className="page"><ErrorNote error={error} /><Link to="/">Back to exams</Link></main>;
  if (!exam) return <main className="page"><Loading /></main>;

  const syllabus = examTabData.syllabus;
  const tests = examTabData.tests;
  const papers = examTabData.papers;

  return (
    <main className="page">
      <Link to="/" className="back">All exams</Link>
      <h1>{exam.name}</h1>
      <p className="lede">{exam.description}</p>
      <p className="muted">{exam.body} · Age {exam.minAge}–{exam.maxAge}</p>
      <p className="note">Sample data. Confirm dates, pattern and eligibility on the official notification before you rely on them.</p>

      <div className="tabs" role="tablist">
        {TABS.map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className={`tab ${tab === t ? 'on' : ''}`} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      <div className="tabpanel" role="tabpanel">
        {tab === 'Pattern' && <Pattern exam={exam} />}
        {tab !== 'Pattern' && tabLoading && <Loading text={`Loading ${tab.toLowerCase()}…`} />}
        {tab !== 'Pattern' && tabError && (
          <><ErrorNote error={tabError} /><button className="btn ghost" onClick={() => setRetryTab((attempt) => attempt + 1)}>Retry</button></>
        )}
        {tab === 'Syllabus' && syllabus !== undefined && !tabError && <SyllabusTree nodes={syllabus} />}
        {tab === 'Previous papers' && papers !== undefined && !tabError && (papers.length === 0
          ? <p className="empty">No previous papers have been added for this exam yet.</p>
          : <ul className="plain">{papers.map((p) => <li key={p.id}>{p.year} {p.shift}</li>)}</ul>)}
        {tab === 'Practice' && tests !== undefined && !tabError && (tests.length === 0
          ? <p className="empty">No quizzes or mocks are available for this exam yet.</p>
          : <ul className="test-list">{tests.map((t) => (
              <li key={t.id}>
                <div>
                  <strong>{t.title}</strong>
                  <div className="muted small">{t.type === 'QUIZ' ? 'Quiz' : t.type} · {t.questionCount} questions · {t.durationMin} min</div>
                </div>
                <Link className="btn" to={`/test/${t.id}`}>Start</Link>
              </li>
            ))}</ul>)}
      </div>
    </main>
  );
}
