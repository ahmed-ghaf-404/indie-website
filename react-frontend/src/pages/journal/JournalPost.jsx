import { useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Link, useParams } from "react-router-dom";
import { formatPostDate } from "../../lib/journal-content.js";
import { useContent } from "../../lib/posts.js";
import "../../styles/journal.css";

export default function JournalPost() {
  const { posts, loading, error } = useContent();
  const { slug } = useParams();
  const index = posts.findIndex((post) => post.slug === slug);
  const post = posts[index];

  useEffect(() => {
    const previousTitle = document.title;
    document.title = post
      ? `${post.title} | ChocoRoku`
      : "Entry not found | ChocoRoku";
    window.scrollTo(0, 0);
    return () => {
      document.title = previousTitle;
    };
  }, [post]);

  if (loading || error)
    return (
      <div className="journal-page">
        <p role="status">{error || "Opening the entry…"}</p>
      </div>
    );

  if (!post) {
    return (
      <div className="journal-page">
        <h1>Entry not found</h1>
        <p>This entry may have moved, or the link may be mistyped.</p>
        <p>
          <Link to="/journal">Browse the journal</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="journal-page">
      <p>
        <Link to="/journal">All entries</Link>
      </p>
      <article>
        <h1 className="journal-title">{post.title}</h1>
        <p className="journal-date">
          <time dateTime={post.date}>{formatPostDate(post.date)}</time>
        </p>
        <div className="journal-body">
          <ReactMarkdown>{post.body}</ReactMarkdown>
        </div>
      </article>
      <nav className="post-navigation" aria-label="More entries">
        {posts[index + 1] && (
          <Link to={`/journal/${posts[index + 1].slug}`}>
            Older: {posts[index + 1].title}
          </Link>
        )}
        {posts[index - 1] && (
          <Link to={`/journal/${posts[index - 1].slug}`}>
            Newer: {posts[index - 1].title}
          </Link>
        )}
      </nav>
    </div>
  );
}
