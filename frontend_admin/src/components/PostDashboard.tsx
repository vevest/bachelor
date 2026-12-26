import { Button, Card, Grid, Input, Textarea } from "webcoreui/react";
import type { service } from "../types/service.type";
import { useState } from "react";
import { createPost } from "../utils/api";

export default function PostDashboard({ service }: { service?: service }) {
  const [postLength, setPostLength] = useState(0);
  const postMaxLength = 500;
  const updatePostLength = (e: any) => {
    setPostLength(e.target.value.length);
  };
  if (service == undefined) {
    return "error could not find service";
  }
  return (
    <Card>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          //DONE: tilføj post funktion
          const data = Object.fromEntries(new FormData(e.target));

          const req = createPost(service.service_slug, data)
            .then((res) => res)
            .then((d) => {
              if (d.status == 201) {
                e.target.reset();
              }
            });

          console.log(Object.fromEntries(new FormData(e.target)));
          console.log(req);
        }}
      >
        <Grid>
          <Card>
            <h2>New Post</h2>
            <Grid>
              <h3>Title</h3>
              <Input value="" name="post_title"></Input>
              <h3>Content</h3>
              <Textarea
                value=""
                subText={`${postLength}/${postMaxLength}`}
                onChange={updatePostLength}
                maxLength={postMaxLength}
                rows={10}
                name="post_content"
              ></Textarea>
              <Button>Post</Button>
            </Grid>
          </Card>
        </Grid>
      </form>
    </Card>
  );
}
