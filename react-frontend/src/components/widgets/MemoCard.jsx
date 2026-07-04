import "../../styles/memo-card.css";

export default function MemoCard({ title, children }) {
  return (
    <div className="memo-card">
      {title && <div className="memo-header">{title}</div>}
      <div className="memo-body">{children}</div>
    </div>
  );
}
