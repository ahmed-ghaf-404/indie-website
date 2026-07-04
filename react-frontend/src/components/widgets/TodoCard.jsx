import MemoCard from "./MemoCard.jsx";

export default function TodoCard({ items }) {
  return (
    <MemoCard title="To-do List">
      <ul className="memo-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </MemoCard>
  );
}
