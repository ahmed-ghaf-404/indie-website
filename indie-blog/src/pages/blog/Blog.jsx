import {useState, useEffect} from "react";
import BlogPostList from "./BlogPostList";
import "./blog.css";

export default function Blog() {

  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const fakeData = [
      {
        id: 0,
        title: "SSH Better Initials",
        date: "February 20, 2026",
        excerpt:
          `Can I write a script that deploys this website and increase releases and versions? Never done that shit seriously... Releasing bugs into prod, HERE I COME! (PS.If you see this it was deployed via ssh motherfucker)`
      },
      {
        id: 1,
        title: "Dirty Coding",
        date: "February 20, 2026",
        excerpt:
          "I might not have built this in nvim or using pure humanism. This is built on ReactJs (not even .tsx) assisted by AI using beta vscode (FUCK MICROSOFT). I make things look the way they are. AI might not be creator, but I am.",
      },
      {
        id: 2,
        title: "Bad Moon Coding",
        date: "February 19, 2026",
        excerpt:
          "New moon. Again moon. Why moon? The cycle repeats and I sink deep into unwanted thoughts. I wish I had a gun. Just like the Nirvana song.",
      },
    ];

    setPosts(fakeData);
  }, []);

  return (
    <div className="blog-page">
        <BlogPostList posts={posts}/>
    </div>
  );
}