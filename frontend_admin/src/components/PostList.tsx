import { Badge, Button, Card, Flex, Grid, Icon } from "webcoreui/react";

export type TempPost = {
  created_at: string;
  post_content: string;
  post_pk: string;
  post_title: string;
  post_visible: number;
  service_fk: string;
};

export function PostList({ posts }: { posts: TempPost[] }) {
  console.log(posts);
  return (
    <Card>
      <Grid>
        {posts.length > 0
          ? posts.map((post) => {
              return <PostCard post={post} key={post.post_pk}></PostCard>;
            })
          : false}
      </Grid>
    </Card>
  );
}

function PostCard({ post }: { post: TempPost }) {
  // TODO: make function to translate created at into readable date and time
  const onDelete = () => {
    alert("succesfully deleted a post");
  };
  const onEdit = () => {
    alert("succesfully edited a post");
  };
  return (
    <Card>
      <Flex>
        <Button
          theme="flat"
          style={{ position: "absolute", right: "4px", top: "4px" }}
          onClick={onDelete}
        >
          <Icon type="close" size={12}></Icon>
        </Button>
        <Button theme="outline" onClick={onEdit}>
          edit
        </Button>
      </Flex>
      <Grid>
        <h2>{post.post_title}</h2>
        <p>{post.post_content}</p>
      </Grid>
    </Card>
  );
}
