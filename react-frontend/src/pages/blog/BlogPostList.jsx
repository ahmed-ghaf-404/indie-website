import BlogPostCard from "./BlogPostCard.jsx";

export default function BlogPostList({ posts }) {
  return posts.map((post) => <BlogPostCard key={post.id} post={post} />);
}
