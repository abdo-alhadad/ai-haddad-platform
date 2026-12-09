import { useEffect, useMemo, useState } from 'react';
import { ALL_LESSONS, COURSES, TRACKS } from './data.js';

const PROGRESS_KEY = 'alhaddad.progress';
const NAV = ['Dashboard', 'Catalogue', 'My learning', 'Notes'];

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '[]');
  } catch {
    return [];
  }
}

function percent(done, total) {
  return total === 0 ? 0 : Math.round((done / total) * 100);
}

function CourseCard({ course, done, onOpen }) {
  const value = percent(done, course.lessons.length);
  return (
    <button type="button" className="course" onClick={() => onOpen(course)}>
      <span className="course__top">
        <span className="pill">{course.track}</span>
        <span className="course__level">{course.level}</span>
      </span>
      <span className="course__title">{course.title}</span>
      <span className="course__blurb">{course.blurb}</span>
      <span className="course__meta">
        <span>{course.lessons.length} lessons</span>
        <span>{course.hours}h</span>
        <span>{course.students.toLocaleString()} enrolled</span>
      </span>
      <span className="progress">
        <span className="progress__track"><span className="progress__fill" style={{ width: `${value}%` }} /></span>
        <span className="progress__value">{value}%</span>
      </span>
    </button>
  );
}

function CoursePanel({ course, done, onToggle, onClose }) {
  const value = percent(done.length, course.lessons.length);
  return (
    <div className="panel-backdrop" onClick={onClose}>
      <aside className="panel" onClick={(event) => event.stopPropagation()}>
        <header className="panel__head">
          <span className="pill">{course.track} · {course.level}</span>
          <h2>{course.title}</h2>
          <p className="panel__blurb">{course.blurb}</p>
          <button type="button" className="panel__close" onClick={onClose} aria-label="Close">×</button>
        </header>

        <div className="panel__stats">
          <div><span>Instructor</span><strong>{course.instructor}</strong></div>
          <div><span>Length</span><strong>{course.hours} hours</strong></div>
          <div><span>Finished</span><strong>{value}%</strong></div>
        </div>

        <h3 className="panel__label">Lessons</h3>
        <ul className="lessons">
          {course.lessons.map((lesson, index) => {
            const isDone = done.includes(lesson.id);
            return (
              <li key={lesson.id} className={isDone ? 'is-done' : ''}>
                <button type="button" className="lesson" onClick={() => onToggle(lesson.id)}>
                  <span className="lesson__check" aria-hidden="true">{isDone ? '✓' : index + 1}</span>
                  <span className="lesson__body">
                    <span className="lesson__title">{lesson.title}</span>
                    <span className="lesson__meta">{lesson.minutes} min</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
    </div>
  );
}

export default function App() {
  const [done, setDone] = useState(readProgress);
  const [track, setTrack] = useState('All');
  const [query, setQuery] = useState('');
  const [openCourse, setOpenCourse] = useState(null);
  const [tab, setTab] = useState('Dashboard');

  useEffect(() => {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(done));
  }, [done]);

  function toggleLesson(id) {
    setDone((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  const minutesDone = useMemo(
    () => ALL_LESSONS.filter((lesson) => done.includes(lesson.id)).reduce((sum, lesson) => sum + lesson.minutes, 0),
    [done],
  );

  const courses = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return COURSES.filter((course) => {
      if (track !== 'All' && course.track !== track) return false;
      if (needle && !`${course.title} ${course.instructor} ${course.track}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [track, query]);

  const inProgress = COURSES.map((course) => ({
    course,
    doneCount: course.lessons.filter((lesson) => done.includes(lesson.id)).length,
  })).filter((row) => row.doneCount > 0 && row.doneCount < row.course.lessons.length);

  const nextLesson = ALL_LESSONS.find((lesson) => !done.includes(lesson.id));
  const overall = percent(done.length, ALL_LESSONS.length);

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#top">
          <span className="brand__mark" aria-hidden="true">AH</span>
          <span>
            <strong>Al-Haddad</strong>
            <small>Platform</small>
          </span>
        </a>
        <nav className="nav">
          {NAV.map((item) => (
            <button
              key={item}
              type="button"
              className={tab === item ? 'is-active' : ''}
              onClick={() => setTab(item)}
            >
              {item}
            </button>
          ))}
        </nav>
        <div className="sidebar__foot">
          <span className="eyebrow">Overall progress</span>
          <strong>{overall}%</strong>
          <span className="progress__track"><span className="progress__fill" style={{ width: `${overall}%` }} /></span>
          <small>{done.length} of {ALL_LESSONS.length} lessons</small>
        </div>
      </aside>

      <main className="main" id="top">
        <header className="topbar">
          <div>
            <span className="eyebrow">{tab}</span>
            <h1>Welcome back, Abdo.</h1>
          </div>
          <div className="topbar__right">
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search courses or instructors"
              aria-label="Search courses"
            />
            <span className="streak">4 day streak</span>
          </div>
        </header>

        <section className="stats">
          <div><span>Lessons finished</span><strong>{done.length}</strong></div>
          <div><span>Minutes watched</span><strong>{minutesDone}</strong></div>
          <div><span>Courses in progress</span><strong>{inProgress.length}</strong></div>
          <div><span>Catalogue</span><strong>{COURSES.length}</strong></div>
        </section>

        <section className="continue">
          <div>
            <span className="eyebrow">Next up</span>
            <h2>{nextLesson ? nextLesson.title : 'Everything is finished'}</h2>
            <p>
              {nextLesson
                ? `${nextLesson.courseTitle} · ${nextLesson.minutes} minutes`
                : 'Pick another course from the catalogue below.'}
            </p>
          </div>
          {nextLesson ? (
            <button
              type="button"
              className="primary"
              onClick={() => setOpenCourse(COURSES.find((item) => item.id === nextLesson.courseId))}
            >
              Continue learning
            </button>
          ) : null}
        </section>

        <div className="toolbar">
          <div className="chips">
            {TRACKS.map((item) => (
              <button key={item} type="button" className={`chip ${track === item ? 'is-active' : ''}`} onClick={() => setTrack(item)}>
                {item}
              </button>
            ))}
          </div>
          <span className="toolbar__count">{courses.length} courses</span>
        </div>

        {courses.length === 0 ? (
          <p className="empty">No course matches that search.</p>
        ) : (
          <div className="grid">
            {courses.map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                done={course.lessons.filter((lesson) => done.includes(lesson.id)).length}
                onOpen={setOpenCourse}
              />
            ))}
          </div>
        )}

        <footer className="footer">
          <span>Al-Haddad Platform — a React learning interface with local progress.</span>
          <a href="https://github.com/abdo-alhadad/ai-haddad-platform">Source on GitHub</a>
        </footer>
      </main>

      {openCourse ? (
        <CoursePanel course={openCourse} done={done} onToggle={toggleLesson} onClose={() => setOpenCourse(null)} />
      ) : null}
    </div>
  );
}
