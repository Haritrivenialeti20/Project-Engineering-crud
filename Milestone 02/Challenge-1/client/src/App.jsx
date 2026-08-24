import { useEffect, useMemo, useState } from "react";
import "./index.css";

const initialTasks = [
  { id: 1, title: "Review project brief", priority: "High", completed: true },
  { id: 2, title: "Plan the next feature", priority: "Medium", completed: false },
  { id: 3, title: "Write implementation notes", priority: "Low", completed: false },
];

function App() {
  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("focusforge-tasks")) || initialTasks; }
    catch { return initialTasks; }
  });
  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => { localStorage.setItem("focusforge-tasks", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => {
    if (!running) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => value > 0 ? value - 1 : 0), 1000);
    return () => window.clearInterval(timer);
  }, [running]);
  useEffect(() => { if (seconds === 0) setRunning(false); }, [seconds]);

  const completed = tasks.filter((task) => task.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;
  const remaining = tasks.length - completed;
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  const sortedTasks = useMemo(() => {
    const rank = { High: 0, Medium: 1, Low: 2 };
    return [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed) || rank[a.priority] - rank[b.priority]);
  }, [tasks]);

  function addTask(event) {
    event.preventDefault();
    const title = newTask.trim();
    if (!title) return;
    setTasks((items) => [{ id: Date.now(), title, priority, completed: false }, ...items]);
    setNewTask("");
  }

  function toggleTask(id) {
    setTasks((items) => items.map((task) => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  function deleteTask(id) { setTasks((items) => items.filter((task) => task.id !== id)); }
  function resetTimer() { setRunning(false); setSeconds(25 * 60); }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div><p className="eyebrow">FOCUSFORGE</p><h1>Make progress visible.</h1></div>
        <div className="date-chip">Today · {new Date().toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div>
      </header>

      <section className="hero-grid">
        <article className="timer-card card">
          <div className="card-heading"><div><p className="eyebrow">FOCUS SESSION</p><h2>One clear block at a time</h2></div><span className={running ? "live-dot active" : "live-dot"}>{running ? "LIVE" : "READY"}</span></div>
          <div className="timer">{minutes}:{secs}</div>
          <p className="timer-caption">A 25-minute session replaces passive quotes with an action you can start now.</p>
          <div className="timer-actions"><button className="primary" onClick={() => setRunning((value) => !value)}>{running ? "Pause session" : "Start session"}</button><button className="secondary" onClick={resetTimer}>Reset</button></div>
        </article>
        <article className="progress-card card">
          <p className="eyebrow">TODAY'S PROGRESS</p><div className="progress-number">{completed}<span> / {tasks.length}</span></div><p className="progress-label">tasks completed</p><div className="progress-track"><div style={{ width: `${progress}%` }} /></div><p className="supporting">{remaining ? `${remaining} ${remaining === 1 ? "task" : "tasks"} left to complete your list.` : "Everything is complete. Great work."}</p></article>
      </section>

      <section className="content-grid">
        <article className="tasks-card card"><div className="card-heading"><div><p className="eyebrow">TASK PLAN</p><h2>Work that moves you forward</h2></div><span className="task-count">{tasks.length} total</span></div>
          <form className="add-form" onSubmit={addTask}><input aria-label="Task title" value={newTask} onChange={(event) => setNewTask(event.target.value)} placeholder="Add a task you can finish..." /><select aria-label="Task priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option>High</option><option>Medium</option><option>Low</option></select><button className="primary" type="submit">Add task</button></form>
          <div className="task-list">{sortedTasks.map((task) => <div className={`task-row ${task.completed ? "done" : ""}`} key={task.id}><button className="check" onClick={() => toggleTask(task.id)} aria-label={`Mark ${task.title} complete`}>{task.completed ? "✓" : ""}</button><div className="task-copy"><span>{task.title}</span><small className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</small></div><button className="delete" onClick={() => deleteTask(task.id)} aria-label={`Delete ${task.title}`}>Remove</button></div>)}{!tasks.length && <p className="empty">Your next achievable task will appear here.</p>}</div>
        </article>
        <aside className="insight-card card"><p className="eyebrow">WHY THIS HELPS</p><h2>Momentum comes from action.</h2><p>Motivational quotes are easy to ignore. A timer creates a clear start, while priorities and progress make the next useful action obvious.</p><div className="metric"><strong>{progress}%</strong><span>of today's plan complete</span></div><div className="metric"><strong>{completed}</strong><span>small wins recorded</span></div></aside>
      </section>
    </main>
  );
}

export default App;
