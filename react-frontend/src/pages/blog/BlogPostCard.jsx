export default function BlogPostCard({ post }) {
  return (
    <article className="blog-post">
      <h2>{post.title}</h2>
      <p className="blog-date">{post.date}</p>
      <p>{post.excerpt}</p>
    </article>
  );
}
