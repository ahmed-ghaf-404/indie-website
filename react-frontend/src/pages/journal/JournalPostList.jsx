import JournalPostCard from "./JournalPostCard.jsx";

export default function JournalPostList({ posts }) {
  if (posts.length === 0) return <p>No entries yet. Check back soon!</p>;
  return posts.map((post) => <JournalPostCard key={post.slug} post={post} />);
}
