import ReactMarkdown from "react-markdown";
import { useContent } from "../lib/posts.js";
export default function Home() {
  const { content, loading, error } = useContent();
  return (
    <div className="home-page journal-body">
      {loading ? (
        <p>Opening the page…</p>
      ) : error ? (
        <p role="alert">{error}</p>
      ) : (
        <ReactMarkdown>{content.home}</ReactMarkdown>
      )}
    </div>
  );
}
