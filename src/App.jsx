import { NavLink, Route, Routes } from 'react-router-dom';
import Home from './pages/Home.jsx';
import ExamDetail from './pages/ExamDetail.jsx';
import ScrapedUpdateDetail from './pages/ScrapedUpdateDetail.jsx';
import TestPlayer from './pages/TestPlayer.jsx';
import Result from './pages/Result.jsx';
import Dashboard from './pages/Dashboard.jsx';

export default function App() {
  return (
    <>
      <header className="topbar">
        <NavLink to="/" className="brand">Exam_Taiyari</NavLink>
        <nav>
          <NavLink to="/" end>Exams</NavLink>
          <NavLink to="/dashboard">My progress</NavLink>
        </nav>
      </header>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/exams/:slug" element={<ExamDetail />} />
        <Route path="/updates/:slug" element={<ScrapedUpdateDetail />} />
        <Route path="/test/:id" element={<TestPlayer />} />
        <Route path="/result/:attemptId" element={<Result />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<main className="page"><h1>Page not found</h1><p>Go back to the <NavLink to="/">exam list</NavLink>.</p></main>} />
      </Routes>
    </>
  );
}
