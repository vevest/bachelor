import { useState } from "react";
import type { service } from "../types/service.type";
import PostDashboard from "./PostDashboard";
import { PostList, type Post } from "./PostList";

export default function Posts({
  service,
  initialPosts,
}: {
  service: service;
  initialPosts: Post[];
}) {
  const [posts, setPosts] = useState(initialPosts);

  return (
    <>
      <PostDashboard
        service={service}
        onPostCreated={(post) => setPosts((list) => [post, ...list])}
      />
      <PostList
        posts={posts}
        onDeleted={(id) =>
          setPosts((list) => list.filter((post) => post.post_pk !== id))
        }
        onUpdated={(updated) =>
          setPosts((list) =>
            list.map((post) => (post.post_pk === updated.post_pk ? updated : post)),
          )
        }
      />
    </>
  );
}
