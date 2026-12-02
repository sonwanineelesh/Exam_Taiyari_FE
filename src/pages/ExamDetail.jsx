import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import SyllabusTree from '../components/SyllabusTree.jsx';
import { Loading, ErrorNote } from '../components/Loading.jsx';

const TABS = ['Syllabus', 'Previous papers', 'Practice'];

export default function ExamDetail() {
  const { slug } = useParams();
  const location = useLocation();
  const [tab, setTab] = useState('Syllabus');
  const [exam, setExam] = useState(() => location.state?.exam?.slug === slug ? location.state.exam : null);
  const [tabData, setTabData] = useState({});
  const [tabErrors, setTabErrors] = useState({});
  const [retryRequest, setRetryRequest] = useState(null);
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
      : 'papers';
  const examTabData = tabData[slug] || {};
  const tabError = tabErrors[slug]?.[dataKey];

  useEffect(() => {
    let active = true;
    const keys = retryRequest?.slug === slug
      ? [retryRequest.key]
      : ['syllabus', 'papers', 'tests'];

    keys.forEach((key) => {
      if (retryRequest?.slug !== slug && examTabData[key] !== undefined) return;

      setTabErrors((current) => ({
        ...current,
        [slug]: { ...(current[slug] || {}), [key]: null },
      }));
      const request = key === 'syllabus' ? api.getSyllabus(slug)
        : key === 'tests' ? api.getTests(slug)
          : api.getPapers(slug);
      request
        .then((result) => {
          if (active) setTabData((current) => ({
            ...current,
            [slug]: { ...(current[slug] || {}), [key]: result },
          }));
        })
        .catch((reason) => {
          if (active) setTabErrors((current) => ({
            ...current,
            [slug]: { ...(current[slug] || {}), [key]: reason },
          }));
        });
    });
    return () => { active = false; };
  }, [slug, retryRequest]);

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
        {tabError && (
          <><ErrorNote error={tabError} /><button className="btn ghost" onClick={() => setRetryRequest({ slug, key: dataKey })}>Retry</button></>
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
