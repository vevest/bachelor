import PostForm from "./PostForm";
import { useEffect, useRef, useState } from "react";
import { deletePost, updatePost } from "../utils/api";
import { Badge, Button, Card, Flex, Grid } from "webcoreui/react";

export type Post = {
  post_content: string;
  post_pk: string;
  post_title: string;
};

export function PostList({
  posts,
  onDeleted,
  onUpdated,
}: {
  posts: Post[];
  onDeleted: (id: string) => void;
  onUpdated: (post: Post) => void;
}) {
  return (
    <Grid Element="section" gap="md" aria-label="Published posts">
      <Flex gap="sm" alignment={{ horizontal: "between", vertical: "center" }}>
        <h2>Published posts</h2>
        <Badge theme="secondary" rounded aria-live="polite">
          {posts.length} {posts.length === 1 ? "post" : "posts"}
        </Badge>
      </Flex>
      {!posts.length && (
        <Card secondary>
          <p role="status">No posts yet. Your first post will appear here when you publish it.</p>
        </Card>
      )}
      {posts.map((post) => (
        <PostCard
          key={post.post_pk}
          post={post}
          onDeleted={() => onDeleted(post.post_pk)}
          onUpdated={onUpdated}
        />
      ))}
    </Grid>
  );
}

function PostCard({ post, onDeleted, onUpdated }: {
  post: Post;
  onDeleted: () => void;
  onUpdated: (post: Post) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (editing) dialog.current?.showModal();
  }, [editing]);

  const onDelete = async () => {
    if (!confirm(`Are you sure you want to delete “${post.post_title}”?`)) return;

    setPending(true);
    try {
      await deletePost(post.post_pk);
      onDeleted();
    } catch {
      alert("Could not delete the post. Please try again.");
    } finally {
      setPending(false);
    }
  };

  function cancelEdit() {
    if (pending) return;
    const form = dialog.current?.querySelector("form");
    if (form) {
      const data = new FormData(form);
      const changed = data.get("post_title") !== post.post_title
        || data.get("post_content") !== post.post_content;
      if (changed && !confirm("Discard your changes?")) return;
    }
    dialog.current?.close();
  }

  return (
    <Card Element="article">
      <Grid gap="md">
        <h3>{post.post_title}</h3>
        <p className="post-content">{post.post_content}</p>
        <Flex wrap="wrap" gap="sm" alignment={{ horizontal: "between", vertical: "center" }}>
          <Button theme="flat" className="post-delete" disabled={pending} onClick={onDelete}>
            Delete
          </Button>
          <Button theme="outline" disabled={pending} onClick={() => setEditing(true)}>
            Edit post
          </Button>
        </Flex>
      </Grid>
      <dialog
        ref={dialog}
        aria-label="Edit post"
        className="post-dialog"
        onClose={() => setEditing(false)}
        onCancel={(e) => {
          e.preventDefault();
          cancelEdit();
        }}
      >
        {editing && (
          <Card>
            <PostForm
              post={post}
              pending={pending}
              onCancel={cancelEdit}
              onSave={async (draft) => {
                setPending(true);
                try {
                  await updatePost(post.post_pk, draft);
                  onUpdated({ ...post, ...draft });
                  dialog.current?.close();
                } finally {
                  setPending(false);
                }
              }}
            />
          </Card>
        )}
      </dialog>
    </Card>
  );
}
