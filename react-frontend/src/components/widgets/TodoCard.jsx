import MemoCard from "./MemoCard.jsx";
import "../../styles/todo.css";
export default function TodoCard({ items = [] }) {
  return (
    <MemoCard title="To-do list">
      <ul className="public-todos">
        {items.map((item) => (
          <li key={item.id} className={item.done ? "todo-complete" : ""}>
            <span aria-label={item.done ? "Completed" : "Pending"}>
              {item.done ? "☑" : "☐"}
            </span>{" "}
            <span>{item.text}</span>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p>No loose ends.</p>}
    </MemoCard>
  );
}
