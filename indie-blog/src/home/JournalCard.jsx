import MemoCard from "./MemoCard";

const JournalCard = ({ author, time, text }) => {
  return (
    <MemoCard title={`${author} ❤️ ${time}`}>
      <p>{text}</p>
    </MemoCard>
  );
};

export default JournalCard;
