const wrong: number = 'text'
  import { useEffect, useState, type FormEvent } from "react";
import { Channel, listen } from "pywui";
// the typed client generated from the Python commands (`pywui gen-ts`)
import * as api from "./client/apiClient";
import { onPage, pages } from "./shell";

export default function App() {
  const [page, setPage] = useState("home");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [greeting, setGreeting] = useState("");
  const [tasks, setTasks] = useState<{ text: string; done?: boolean }[]>([]);
  const [text, setText] = useState("");
  const [about, setAbout] = useState({ system: "", python: "" });
  const [progress, setProgress] = useState(0);

  useEffect(() => onPage(setPage), []);

  useEffect(() => {
    api.loadTasks().then((saved) => setTasks(saved.tasks ?? []));
    api.about().then(setAbout);
    // Python -> frontend: events emitted by the `ticker` background task
    const unlisten = listen<{ time: string }>("tick", (e) => setTime(e.payload.time));
    return () => void unlisten.then((stop) => stop());
  }, []);

  // frontend -> Python: the `greet` command
  async function greet(e: FormEvent) {
    e.preventDefault();
    setGreeting(await api.greet({ name }));
  }

  // show the tasks, and let Python keep them
  function update(tasks: { text: string; done?: boolean }[]) {
    setTasks(tasks);
    api.saveTasks({ tasks });
  }

  function add(e: FormEvent) {
    e.preventDefault();
    if (text.trim()) update([...tasks, { text: text.trim(), done: false }]);
    setText("");
  }

  // Python -> frontend: values streamed by the `count` command
  async function count() {
    await api.count(new Channel<number>(setProgress));
  }

  return (
    <div className="app">
      <nav>
        {pages.map((p) => (
          <a key={p.id} href={`#/${p.id}`} aria-current={page === p.id ? "page" : undefined}>
            <i className={`icon ${p.id}`} />
            {p.title}
          </a>
        ))}
      </nav>

      {page === "home" && (
        <main>
          <h1>my-app</h1>
          <div className="list">
            <div>
              Python time <span className="quiet">{time}</span>
            </div>
            <a href="#/tasks">
              <span>Tasks to do</span> <span className="quiet">{tasks.filter((task) => !task.done).length}</span>
            </a>
          </div>
          <h2>Say hello from Python</h2>
          <form onSubmit={greet}>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" aria-label="Your name" />
            <button>Greet</button>
          </form>
          <h2>{greeting}</h2>
        </main>
      )}

      {page === "tasks" && (
        <main>
          <h1>Tasks</h1>
          {tasks.length === 0 && <p className="empty">Nothing to do. Add a first task.</p>}
          <ul className="list">
            {tasks.map((task, i) => (
              <li key={i}>
                <label>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => update(tasks.map((t, j) => (j === i ? { ...t, done: !t.done } : t)))}
                  />
                  <span>{task.text}</span>
                </label>
                <button className="remove" aria-label="Remove" onClick={() => update(tasks.filter((_, j) => j !== i))} />
              </li>
            ))}
          </ul>
          <form className="composer" onSubmit={add}>
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder="New task" aria-label="New task" />
            <button>Add</button>
          </form>
        </main>
      )}

      {page === "settings" && (
        <main>
          <h1>Settings</h1>
          <h2>This app</h2>
          <div className="list">
            <div>
              System <span className="quiet">{about.system}</span>
            </div>
            <div>
              Python <span className="quiet">{about.python}</span>
            </div>
          </div>
          <h2>Values sent by Python</h2>
          <div className="list">
            <div>
              <progress max={10} value={progress} aria-label="Values" />
              <button onClick={count}>Count: {progress}</button>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
