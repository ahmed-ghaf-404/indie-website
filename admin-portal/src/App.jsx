import { useEffect, useState } from "react";
import AlbumManager from "./AlbumManager.jsx";
import { request } from "./api.js";
import "./App.css";

export default function App() {
  const [key, setKey] = useState("");
  const [input, setInput] = useState("");
  const [doc, setDoc] = useState(null);
  const [tab, setTab] = useState("Journal");
  const [selected, setSelected] = useState(0);
  const [lockedSlugs, setLockedSlugs] = useState([]);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [page, setPage] = useState("home");
  useEffect(() => {
    function warn(event) {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function change(update) {
    setDoc((current) => ({ ...current, ...update }));
    setDirty(true);
    setMessage("");
  }
  async function login(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await request("/admin/content", input);
      setKey(input);
      setInput("");
      setDoc(data);
      setLockedSlugs(data.journal.map((entry) => entry.slug));
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  async function save() {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const data = await request("/admin/content", key, {
        method: "PUT",
        body: JSON.stringify(doc),
        headers: { "Content-Type": "application/json" },
      });
      setDoc(data);
      setLockedSlugs(data.journal.map((entry) => entry.slug));
      setDirty(false);
      setMessage(
        "Saved. Published content is now available on the public site; drafts remain private.",
      );
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  function editEntry(update) {
    change({
      journal: doc.journal.map((entry, index) =>
        index === selected ? { ...entry, ...update } : entry,
      ),
    });
  }
  const entry = doc?.journal[selected];
  return (
    <div className="admin-shell">
      <header>
        <p className="eyebrow">ChocoRoku · writing desk</p>
        <h1>Site editor</h1>
        <p>Write here. The public site is for reading.</p>
      </header>
      {!key ? (
        <form onSubmit={login} className="login">
          <h2>Unlock the desk</h2>
          <label htmlFor="admin-key">Admin key</label>
          <input
            id="admin-key"
            type="password"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            required
            autoComplete="off"
          />
          <button disabled={busy}>Unlock</button>
          <p>
            The key is kept only in memory. Set ADMIN_WRITE_KEY on the API
            before first use.
          </p>
        </form>
      ) : (
        <>
          <nav aria-label="Editor sections">
            {["Journal", "Album", "Sidebar", "Pages"].map((name) => (
              <button
                key={name}
                aria-pressed={tab === name}
                onClick={() => setTab(name)}
              >
                {name}
              </button>
            ))}
            <button
              onClick={() => {
                if (
                  dirty &&
                  !window.confirm(
                    "Discard unsaved changes and lock the editor?",
                  )
                )
                  return;
                setKey("");
                setDoc(null);
                setDirty(false);
              }}
            >
              Lock desk
            </button>
          </nav>
          <div className="save-bar">
            <span>{dirty ? "Unsaved changes" : "All changes saved"}</span>
            <button disabled={busy || !dirty} onClick={save}>
              {busy ? "Saving…" : "Save changes"}
            </button>
            <a
              href={
                import.meta.env.VITE_PUBLIC_SITE_URL || "http://localhost:3000"
              }
              target="_blank"
              rel="noreferrer"
            >
              View public site
            </a>
          </div>
          <fieldset disabled={busy}>
            {tab === "Journal" && (
              <section>
                <h2>Journal</h2>
                <p>
                  Write Markdown. Leave Draft checked to keep an entry private.
                  Save changes to publish.
                </p>
                <div className="entry-picker">
                  <label htmlFor="choose-entry">Entry</label>
                  <select
                    id="choose-entry"
                    value={selected}
                    onChange={(event) =>
                      setSelected(Number(event.target.value))
                    }
                  >
                    {doc.journal.map((item, index) => (
                      <option value={index} key={index}>
                        {item.title} {item.draft ? "(draft)" : "(published)"}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => {
                      const index = doc.journal.length;
                      change({
                        journal: [
                          ...doc.journal,
                          {
                            slug: `entry-${Date.now()}`,
                            title: "Untitled entry",
                            date: new Date().toISOString().slice(0, 10),
                            excerpt: "",
                            body: "",
                            draft: true,
                          },
                        ],
                      });
                      setSelected(index);
                    }}
                  >
                    New entry
                  </button>
                </div>
                {entry && (
                  <div className="entry-editor">
                    <label>
                      Title
                      <input
                        value={entry.title}
                        maxLength={200}
                        onChange={(event) =>
                          editEntry({ title: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Permalink slug
                      <input
                        value={entry.slug}
                        disabled={lockedSlugs.includes(entry.slug)}
                        onChange={(event) =>
                          editEntry({ slug: event.target.value })
                        }
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                      />
                    </label>
                    <p className="hint">
                      Saved slugs stay fixed so bookmarks keep working.
                    </p>
                    <label>
                      Date
                      <input
                        type="date"
                        value={entry.date}
                        onChange={(event) =>
                          editEntry({ date: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Short introduction
                      <textarea
                        value={entry.excerpt}
                        maxLength={1000}
                        onChange={(event) =>
                          editEntry({ excerpt: event.target.value })
                        }
                      />
                    </label>
                    <label>
                      Entry body (Markdown)
                      <textarea
                        className="markdown"
                        rows={16}
                        value={entry.body}
                        onChange={(event) =>
                          editEntry({ body: event.target.value })
                        }
                      />
                    </label>
                    <label className="inline">
                      <input
                        type="checkbox"
                        checked={entry.draft}
                        onChange={(event) =>
                          editEntry({ draft: event.target.checked })
                        }
                      />
                      Draft — hidden from visitors
                    </label>
                    <button
                      onClick={() => {
                        if (
                          !window.confirm(
                            "Remove this entry? The removal takes effect when you save changes.",
                          )
                        )
                          return;
                        change({
                          journal: doc.journal.filter(
                            (_, index) => index !== selected,
                          ),
                        });
                        setSelected(0);
                      }}
                    >
                      Remove entry
                    </button>
                  </div>
                )}
              </section>
            )}
            {tab === "Sidebar" && (
              <section>
                <h2>Sidebar</h2>
                <h3>Note</h3>
                {["author", "time", "text"].map((field) => (
                  <label key={field}>
                    {field}
                    <input
                      value={doc.note[field]}
                      maxLength={field === "text" ? 2000 : 120}
                      onChange={(event) =>
                        change({
                          note: { ...doc.note, [field]: event.target.value },
                        })
                      }
                    />
                  </label>
                ))}
                <h3>To-do list</h3>
                <p>
                  Visitors see this list, including completed items. Only you
                  can change it.
                </p>
                {doc.todos.map((todo, index) => (
                  <div className="task" key={todo.id}>
                    <input
                      aria-label={`Completed task ${index + 1}`}
                      type="checkbox"
                      checked={todo.done}
                      onChange={(event) =>
                        change({
                          todos: doc.todos.map((item) =>
                            item.id === todo.id
                              ? { ...item, done: event.target.checked }
                              : item,
                          ),
                        })
                      }
                    />
                    <input
                      aria-label={`Task ${index + 1}`}
                      value={todo.text}
                      maxLength={200}
                      onChange={(event) =>
                        change({
                          todos: doc.todos.map((item) =>
                            item.id === todo.id
                              ? { ...item, text: event.target.value }
                              : item,
                          ),
                        })
                      }
                    />
                    <button
                      onClick={() =>
                        change({
                          todos: doc.todos.filter(
                            (item) => item.id !== todo.id,
                          ),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
                <button
                  onClick={() =>
                    change({
                      todos: [
                        ...doc.todos,
                        {
                          id: crypto.randomUUID(),
                          text: "New task",
                          done: false,
                        },
                      ],
                    })
                  }
                >
                  Add task
                </button>
              </section>
            )}
            {tab === "Pages" && (
              <section>
                <h2>Pages</h2>
                <label>
                  Page
                  <select
                    value={page}
                    onChange={(event) => setPage(event.target.value)}
                  >
                    <option value="home">Home</option>
                    <option value="about">About</option>
                  </select>
                </label>
                <label>
                  Page content (Markdown)
                  <textarea
                    className="markdown"
                    rows={22}
                    value={doc[page]}
                    onChange={(event) => change({ [page]: event.target.value })}
                  />
                </label>
                <p>
                  Use headings, links, emphasis and ![description](image URL)
                  for images.
                </p>
              </section>
            )}
          </fieldset>
          {tab === "Album" && <AlbumManager ownerKey={key} />}
        </>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      {message && (
        <p role="status" className="success">
          {message}
        </p>
      )}
    </div>
  );
}
