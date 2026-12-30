import { Card } from "webcoreui/react";
import { useState } from "react";
import PostForm from "./PostForm";
import type { service } from "../types/service.type";
import type { Post } from "./PostList";
import { createPost } from "../utils/api";

export default function PostDashboard({
  service,
  onPostCreated,
}: {
  service: service;
  onPostCreated: (post: Post) => void;
}) {
  const [pending, setPending] = useState(false);

  return (
    <Card className="post-composer">
      <PostForm
        pending={pending}
        onSave={async (draft) => {
          setPending(true);
          try {
            const { post_pk } = await createPost(service.service_slug, draft);
            onPostCreated({ post_pk, ...draft });
          } finally {
            setPending(false);
          }
        }}
      />
    </Card>
  );
}
