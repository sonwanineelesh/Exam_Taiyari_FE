import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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
  const [tab, setTab] = useState('Pattern');
  const [exam, setExam] = useState(null);
  const [syllabus, setSyllabus] = useState([]);
  const [tests, setTests] = useState([]);
  const [papers, setPapers] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    setExam(null); setError(null);
    Promise.all([api.getExam(slug), api.getSyllabus(slug), api.getTests(slug), api.getPapers(slug)])
      .then(([e, s, t, p]) => { setExam(e); setSyllabus(s); setTests(t); setPapers(p); })
      .catch(setError);
  }, [slug]);

  if (error) return <main className="page"><ErrorNote error={error} /><Link to="/">Back to exams</Link></main>;
  if (!exam) return <main className="page"><Loading /></main>;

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
        {tab === 'Syllabus' && <SyllabusTree nodes={syllabus} />}
        {tab === 'Previous papers' && (papers.length === 0
          ? <p className="empty">No previous papers have been added for this exam yet.</p>
          : <ul className="plain">{papers.map((p) => <li key={p.id}>{p.year} {p.shift}</li>)}</ul>)}
        {tab === 'Practice' && (tests.length === 0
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
