import { NavLink } from "react-router-dom";
import {
  formatPostDate,
  groupPostsByMonth,
} from "../../lib/journal-content.js";
import { useContent } from "../../lib/posts.js";
import "../../styles/journal.css";

export default function JournalArchive() {
  const { posts, loading, error } = useContent();
  return (
    <section
      className="journal-archive"
      aria-labelledby="journal-archive-title"
    >
      <h2 id="journal-archive-title">Journal contents</h2>
      <p className="archive-caption">Little moments, filed away.</p>
      {loading ? (
        <p>Opening the contents…</p>
      ) : error ? (
        <p>Journal unavailable.</p>
      ) : posts.length === 0 ? (
        <p>No entries yet. Check back soon!</p>
      ) : (
        groupPostsByMonth(posts).map(({ year, months }, yearIndex) => (
          <details className="archive-year" key={year} open={yearIndex === 0}>
            <summary>
              <span>{year}</span>
            </summary>
            {months.map(({ month, label, posts: monthPosts }, monthIndex) => (
              <details
                className="archive-month"
                key={month}
                open={yearIndex === 0 && monthIndex === 0}
              >
                <summary>
                  <span>{label}</span>
                  <span
                    className="archive-count"
                    aria-label={`${monthPosts.length} ${monthPosts.length === 1 ? "entry" : "entries"}`}
                  >
                    ({monthPosts.length})
                  </span>
                </summary>
                <ul className="archive-entries">
                  {monthPosts.map((post) => (
                    <li key={post.slug}>
                      <time
                        dateTime={post.date}
                        aria-label={formatPostDate(post.date)}
                        title={formatPostDate(post.date)}
                      >
                        {Number(post.date.slice(8))} {label.slice(0, 3)}
                      </time>
                      <NavLink to={`/journal/${post.slug}`}>
                        {post.title}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </details>
        ))
      )}
    </section>
  );
}
