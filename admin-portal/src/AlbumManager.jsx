import { useEffect, useRef, useState } from "react";
import { request } from "./api.js";
const origin = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
async function albumRequest(path, options) {
  return request(
    `/album${path}`,
    options?.headers?.["X-Admin-Key"] || "",
    options,
  );
}
function AlbumEditor({ ownerKey, onPublished }) {
  const [photos, setPhotos] = useState([]);
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [date, setDate] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  });
  const [mode, setMode] = useState("set");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const urls = useRef(new Set());
  useEffect(() => {
    const current = urls.current;
    return () => {
      current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function selectFiles(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (
      photos.length + files.length > 30 ||
      files.some(
        (file) => file.size > 12 * 1024 * 1024 || !allowed.includes(file.type),
      ) ||
      [...photos.map((photo) => photo.file), ...files].reduce(
        (sum, file) => sum + file.size,
        0,
      ) >
        100 * 1024 * 1024
    ) {
      setError(
        "Choose up to 30 JPEG, PNG, GIF or WebP photos, at most 12 MB each and 100 MB in total.",
      );
      return;
    }
    const additions = files.map((file) => {
      const url = URL.createObjectURL(file);
      urls.current.add(url);
      return { id: crypto.randomUUID(), file, url, alt: "" };
    });
    setPhotos((current) => [...current, ...additions]);
    setError("");
  }

  async function publish(event) {
    event.preventDefault();
    if (!photos.length || busy) return;
    setBusy(true);
    setError("");
    const form = new FormData();
    for (const photo of photos) form.append("files", photo.file);
    for (const [key, value] of Object.entries({
      title: title.trim(),
      caption,
      date,
      mode,
      alt_texts: JSON.stringify(photos.map((photo) => photo.alt)),
    }))
      form.append(key, value);
    try {
      const entries = await albumRequest("", {
        method: "POST",
        headers: { "X-Admin-Key": ownerKey },
        body: form,
      });
      if (!Array.isArray(entries))
        throw new Error("The server returned an unexpected album response.");
      onPublished(entries);
      urls.current.forEach((url) => URL.revokeObjectURL(url));
      urls.current.clear();
      setPhotos([]);
      setTitle("");
      setCaption("");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <details className="album-editor" open>
      <summary>Add to the album</summary>
      <p>Photos you publish here are visible to everyone.</p>
      <form onSubmit={publish}>
        <fieldset disabled={busy}>
          <label htmlFor="album-files">
            Choose one photo or a whole handful
          </label>
          <input
            id="album-files"
            type="file"
            accept="image/jpeg,image/png,image/gif,image/webp"
            multiple
            onChange={selectFiles}
          />
          <p className="album-hint">
            Up to 30 photos · 12 MB each · JPEG, PNG, GIF, WebP
          </p>
          <div className="album-draft-photos">
            {photos.map((photo, index) => (
              <div key={photo.id}>
                <img src={photo.url} alt={`Selected photo ${index + 1}`} />
                <label htmlFor={`alt-${photo.id}`}>
                  Describe photo {index + 1}
                </label>
                <input
                  id={`alt-${photo.id}`}
                  value={photo.alt}
                  maxLength={500}
                  placeholder="What is in this photo?"
                  onChange={(event) =>
                    setPhotos((current) =>
                      current.map((item) =>
                        item.id === photo.id
                          ? { ...item, alt: event.target.value }
                          : item,
                      ),
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() => {
                    URL.revokeObjectURL(photo.url);
                    urls.current.delete(photo.url);
                    setPhotos((current) =>
                      current.filter((item) => item.id !== photo.id),
                    );
                  }}
                >
                  Remove photo {index + 1}
                </button>
              </div>
            ))}
          </div>
          <label htmlFor="album-title">Entry title</label>
          <input
            id="album-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={120}
            required
          />
          <label htmlFor="album-caption">A few words</label>
          <textarea
            id="album-caption"
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={3000}
            rows={3}
          />
          <label htmlFor="album-date">Date</label>
          <input
            id="album-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
          <fieldset className="album-grouping">
            <legend>File these as</legend>
            <label>
              <input
                type="radio"
                name="grouping"
                value="set"
                checked={mode === "set"}
                onChange={() => setMode("set")}
              />{" "}
              One entry with all the photos
            </label>
            <label>
              <input
                type="radio"
                name="grouping"
                value="individual"
                checked={mode === "individual"}
                onChange={() => setMode("individual")}
              />{" "}
              A separate entry for each photo
            </label>
          </fieldset>
          <button
            type="submit"
            disabled={!photos.length || !title.trim() || busy}
          >
            {busy
              ? "Publishing…"
              : `Publish ${photos.length || ""} ${photos.length === 1 ? "photo" : "photos"}`}
          </button>
        </fieldset>
      </form>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}

function MetadataEditor({ entry, ownerKey, onSaved }) {
  const [value, setValue] = useState({
    title: entry.title,
    caption: entry.caption,
    date: entry.date,
    alt_texts: entry.photos.map((photo) => photo.alt),
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <details>
      <summary>Edit entry</summary>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          try {
            await request(`/album/${entry.id}`, ownerKey, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(value),
            });
            onSaved();
          } catch (error) {
            setError(error.message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <fieldset disabled={busy}>
          <label>
            Title
            <input
              required
              maxLength={120}
              value={value.title}
              onChange={(event) =>
                setValue({ ...value, title: event.target.value })
              }
            />
          </label>
          <label>
            Caption
            <textarea
              maxLength={3000}
              value={value.caption}
              onChange={(event) =>
                setValue({ ...value, caption: event.target.value })
              }
            />
          </label>
          <label>
            Date
            <input
              required
              type="date"
              value={value.date}
              onChange={(event) =>
                setValue({ ...value, date: event.target.value })
              }
            />
          </label>
          {value.alt_texts.map((alt, index) => (
            <label key={index}>
              Photo {index + 1} description
              <input
                value={alt}
                maxLength={500}
                onChange={(event) =>
                  setValue({
                    ...value,
                    alt_texts: value.alt_texts.map((text, i) =>
                      i === index ? event.target.value : text,
                    ),
                  })
                }
              />
            </label>
          ))}
          <button>Save album entry</button>
        </fieldset>
      </form>
      {error && <p role="alert">{error}</p>}
    </details>
  );
}

export default function AlbumManager({ ownerKey }) {
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  async function load() {
    try {
      setEntries(await request("/album", ownerKey));
    } catch (error) {
      setError(error.message);
    }
  }
  useEffect(() => {
    load();
  }, []);
  async function remove(id) {
    if (!window.confirm("Permanently remove this album entry and its photos?"))
      return;
    try {
      await request(`/album/${id}`, ownerKey, { method: "DELETE" });
      await load();
      setNotice("Entry removed.");
    } catch (error) {
      setError(error.message);
    }
  }
  return (
    <section className="album-page">
      <h2>Album</h2>
      <p>
        Album publishing and removal take effect immediately, separately from
        Save changes.
      </p>
      <AlbumEditor
        ownerKey={ownerKey}
        onPublished={() => {
          load();
          setNotice("Photos published to the public album.");
        }}
      />
      {error && <p role="alert">{error}</p>}
      {notice && <p role="status">{notice}</p>}
      <div className="photo-grid">
        {entries.map((entry) => (
          <article key={entry.id}>
            <img
              src={`${origin}${entry.photos[0].url}`}
              alt={entry.photos[0].alt}
            />
            <h3>{entry.title}</h3>
            <p>
              {entry.date} · {entry.photos.length} photos
            </p>
            <p>{entry.caption}</p>
            <MetadataEditor
              entry={entry}
              ownerKey={ownerKey}
              onSaved={() => {
                load();
                setNotice("Album entry updated.");
              }}
            />
            <button onClick={() => remove(entry.id)}>Remove entry</button>
          </article>
        ))}
      </div>
    </section>
  );
}
