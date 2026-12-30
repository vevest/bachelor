import { useState, type SubmitEvent } from "react";
import { Button, Flex, Grid, Icon } from "webcoreui/react";
import { Field, TextField, ValidatedForm } from "./ValidatedForm";
import type { Post } from "./PostList";

type Draft = Pick<Post, "post_title" | "post_content">;

export default function PostForm({
  post,
  onSave,
  onCancel,
  pending,
}: {
  post?: Post;
  onSave: (draft: Draft) => Promise<void>;
  onCancel?: () => void;
  pending: boolean;
}) {
  const [title, setTitle] = useState(post?.post_title ?? "");
  const [content, setContent] = useState(post?.post_content ?? "");
  const [error, setError] = useState("");
  const unchanged = title.trim() === post?.post_title && content.trim() === post.post_content;

  async function submit(e: SubmitEvent<HTMLFormElement>) {
    if (pending || unchanged) return;
    const form = e.currentTarget;
    setError("");
    try {
      await onSave({ post_title: title.trim(), post_content: content.trim() });
      if (!post) {
        form.reset();
        setTitle("");
        setContent("");
      }
    } catch {
      setError("Could not save your post. Please try again.");
    }
  }

  return (
    <ValidatedForm onSubmit={submit}>
      <Grid gap="md">
        <h2>{post ? "Edit post" : "New post"}</h2>
        <Field
          label="Title"
          name="post_title"
          value={post?.post_title ?? ""}
          onChange={(e) => setTitle(e.currentTarget.value)}
          subText={`${title.length}/100`}
          maxLength={100}
          disabled={pending}
          required
        />
        <TextField
          label="Content"
          name="post_content"
          value={post?.post_content ?? ""}
          onChange={(e) => setContent(e.currentTarget.value)}
          subText={`${content.length}/500`}
          maxLength={500}
          rows={7}
          disabled={pending}
          required
        />
        {error && <p className="field-error" role="alert">{error}</p>}
        <Flex wrap="wrap" gap="sm" alignment={{ horizontal: "end" }}>
          {onCancel && (
            <Button type="button" theme="outline" disabled={pending} onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" theme="info" disabled={pending || unchanged}>
            <Icon type={post ? "check" : "plus"} size={16} />
            {pending ? "Saving..." : post ? "Save changes" : "Publish post"}
          </Button>
        </Flex>
      </Grid>
    </ValidatedForm>
  );
}
