import PostForm from "./PostForm";
import { useRef, useState } from "react";
import { deletePost, updatePost } from "../utils/api";
import { Button, Card, Flex, Grid, Icon } from "webcoreui/react";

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
    <Card>
      <Grid>
        {posts.map((post) => (
          <PostCard
            key={post.post_pk}
            post={post}
            onDeleted={() => onDeleted(post.post_pk)}
            onUpdated={onUpdated}
          />
        ))}
      </Grid>
    </Card>
  );
}

function PostCard({ post, onDeleted, onUpdated }: {
  post: Post;
  onDeleted: () => void;
  onUpdated: (post: Post) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [pending, setPending] = useState(false);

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

  const [editing, setEditing] = useState(false);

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
    <Card>
      <Flex>
        <Button
          theme="flat"
          style={{ position: "absolute", right: "4px", top: "4px" }}
          aria-label="Delete post"
          disabled={pending}
          onClick={onDelete}
        >
          <Icon type="close" size={12}></Icon>
        </Button>
        <Button theme="outline" disabled={pending} onClick={() => {
          setEditing(true);
          dialog.current?.showModal();
        }}>
          edit
        </Button>
      </Flex>
      <dialog
        ref={dialog}
        aria-label="Edit post"
        style={{ margin: "auto", width: "min(90vw, 500px)", padding: 0 }}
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
      <Grid>
        <h2>{post.post_title}</h2>
        <p>{post.post_content}</p>
      </Grid>
    </Card>
  );
}
