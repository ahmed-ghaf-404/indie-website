import MemoCard from "./MemoCard";

const TodoCard = ({ items }) => {
  return (
    <MemoCard title="To-do List">
      <ul className="memo-list">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </MemoCard>
  );
};

export default TodoCard;
