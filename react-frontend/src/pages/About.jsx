import ReactMarkdown from "react-markdown";
import { useContent } from "../lib/posts.js";
export default function About() {
  const { content, loading, error } = useContent();
  return (
    <div className="home-page journal-body">
      {loading ? (
        <p>Opening the page…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <ReactMarkdown>{content.about}</ReactMarkdown>
      )}
    </div>
  );
}
