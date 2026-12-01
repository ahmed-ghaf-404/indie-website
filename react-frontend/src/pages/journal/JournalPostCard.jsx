import { Link } from "react-router-dom";
import { formatPostDate } from "../../lib/journal-content.js";

export default function JournalPostCard({ post }) {
  return (
    <article className="journal-post">
      <h2>
        <Link to={`/journal/${post.slug}`}>{post.title}</Link>
      </h2>
      <p className="journal-date">
        <time dateTime={post.date}>{formatPostDate(post.date)}</time>
      </p>
      <p>{post.excerpt}</p>
      <p>
        <Link to={`/journal/${post.slug}`}>Read entry</Link>
      </p>
    </article>
  );
}
