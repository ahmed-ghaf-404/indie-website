import { Link } from "react-router-dom";
import JournalPostList from "./JournalPostList.jsx";
import { useContent } from "../../lib/posts.js";
import "../../styles/journal.css";

export default function Journal() {
  const { posts, loading, error } = useContent();
  return (
    <div className="journal-page">
      <h1 className="journal-title">Words into the void</h1>
      {loading ? (
        <p>Opening the journal…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <JournalPostList posts={posts} />
      )}
    </div>
  );
}
