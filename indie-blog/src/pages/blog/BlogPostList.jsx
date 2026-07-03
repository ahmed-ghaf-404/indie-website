import BlogPostCard from "./BlogPostCard";

export default function BlogPostList({ posts }) {
  return (
    <>
      {
        posts.map((post) => (
          <BlogPostCard key={post.id} post={post} />
      ))} 
    </>
  );
}