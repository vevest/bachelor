import { Button, Card, Grid, Input, Textarea } from "webcoreui/react";
import type { service } from "../types/service.type";
import { useState } from "react";

export default function PostDashboard({ service }: { service: service }) {
  const [postLength, setPostLength] = useState(0);
  const postMaxLength = 500;
  const updatePostLength = (e: any) => {
    setPostLength(e.target.value.length);
  };
  return (
    <Card>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          //TODO: tilføj post funktion
          const data = Object.fromEntries(new FormData(e.target));
          const req = fetch("/create-post", {
            method: "POST",
            headers: { auth: "example" },
            body: JSON.stringify(data),
          }).then((res) => {
            res.json();
          });
          console.log(Object.fromEntries(new FormData(e.target)));
        }}
      >
        <Grid>
          <Card>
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
