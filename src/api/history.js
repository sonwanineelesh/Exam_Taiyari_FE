const STORAGE_KEY = 'paperwork:attempts';

export function saveAttempt(attempt) {
  const attempts = loadAttempts();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([attempt, ...attempts.filter((item) => item.attemptId !== attempt.attemptId)]));
}

export function loadAttempts() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function getAttempt(attemptId) {
  return loadAttempts().find((attempt) => attempt.attemptId === attemptId) || null;
}
