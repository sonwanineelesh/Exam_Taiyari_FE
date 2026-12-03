import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { ErrorNote, Loading } from '../components/Loading.jsx';

export default function ScrapedUpdateDetail() {
  const { slug } = useParams();
  const [update, setUpdate] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setUpdate(null);
    setError(null);
    api.getUpdate(slug)
      .then((result) => { if (active) setUpdate(result); })
      .catch((reason) => { if (active) setError(reason); });
    return () => { active = false; };
  }, [slug]);

  const sections = useMemo(() => {
    const grouped = new Map();
    for (const fact of update?.facts || []) {
      const title = fact.sectionTitle || 'Details';
      if (!grouped.has(title)) grouped.set(title, []);
      grouped.get(title).push(fact);
    }
    return [...grouped.entries()];
  }, [update]);

  if (error) {
    return <main className="page"><ErrorNote error={error} /><Link to="/">Back to exams</Link></main>;
  }
  if (!update) return <main className="page"><Loading /></main>;

  return (
    <main className="page">
      <Link to="/" className="back">All exams</Link>
      <h1>{update.title}</h1>
      <p className="update-detail-meta">
        {update.categories || 'Exam update'}
        {update.publishedAt && (
          <time dateTime={update.publishedAt}>
            {new Date(update.publishedAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            })}
          </time>
        )}
      </p>

      {sections.length === 0
        ? <p className="empty">No additional exam details have been saved for this update yet.</p>
        : sections.map(([title, facts]) => (
            <section className="update-detail-section" key={title}>
              <h2>{title}</h2>
              <dl className="update-facts">
                {facts.map((fact, index) => (
                  <div className="update-fact" key={`${fact.label}-${index}`}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
    </main>
  );
}
