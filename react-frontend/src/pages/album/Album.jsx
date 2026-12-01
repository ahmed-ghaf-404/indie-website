import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { albumImageUrl, albumRequest } from "../../api/album.js";
import { formatPostDate } from "../../lib/journal-content.js";
import "../../styles/album.css";

function AlbumPhoto({ entry }) {
  const [index, setIndex] = useState(0);
  const photo = entry.photos[index];
  return (
    <div className="album-photo-set">
      <a
        href={albumImageUrl(photo.url)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open full photo: ${photo.alt}`}
      >
        <img src={albumImageUrl(photo.url)} alt={photo.alt} loading="lazy" />
      </a>
      {entry.photos.length > 1 && (
        <nav
          className="album-photo-nav"
          aria-label={`Photos in ${entry.title}`}
        >
          <button
            type="button"
            disabled={index === 0}
            onClick={() => setIndex((value) => value - 1)}
          >
            Previous
          </button>
          <span aria-live="polite">
            {index + 1} / {entry.photos.length}
          </span>
          <button
            type="button"
            disabled={index === entry.photos.length - 1}
            onClick={() => setIndex((value) => value + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}

export default function Album() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const result = await albumRequest();
      if (!Array.isArray(result))
        throw new Error("The album server returned an unexpected response.");
      setEntries(result);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, []);

  return (
    <div className="album-page">
      <header className="album-header">
        <h1>Album</h1>
        <p>Small scenes. Good company. Things worth keeping.</p>
      </header>
      {loading ? (
        <p>Opening the photo book…</p>
      ) : error ? (
        <div role="alert">
          <p>{error}</p>
          <button type="button" onClick={load}>
            Try again
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className="album-empty">
          <h2>A fresh page</h2>
          <p>No photos yet. The next little adventure belongs here.</p>
          <Link to="/journal">Read the journal while you wait</Link>
        </div>
      ) : (
        <div className="album-grid">
          {entries.map((entry) => (
            <article className="album-entry" key={entry.id}>
              <AlbumPhoto entry={entry} />
              <h2>{entry.title}</h2>
              <time dateTime={entry.date}>{formatPostDate(entry.date)}</time>
              {entry.caption && (
                <p className="album-caption">{entry.caption}</p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
