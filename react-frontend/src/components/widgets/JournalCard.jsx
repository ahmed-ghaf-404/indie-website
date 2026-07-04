import MemoCard from "./MemoCard.jsx";

export default function JournalCard({ author, time, text }) {
  return (
    <MemoCard title={`${author} - ${time}`}>
      <p>{text}</p>
    </MemoCard>
  );
}
