import {
  Button,
  Card,
  Checkbox,
  Flex,
  Grid,
  Group,
  Input,
  Textarea,
} from "webcoreui/react";
import type { service } from "../types/service.type";
import { useState } from "react";
import {
  weekdayDictionary,
  type OpeningInterval,
  type Weekday,
} from "../types/openingHours.type";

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

function ContactInfo({
  address,
  phone,
  email,
}: {
  address: string;
  phone: string;
  email: string;
}) {
  return (
    <Card>
      <Grid>
        <h3>Contact information</h3>
        <Input label="address" value={address}></Input>
        <Input label="phone" value={phone}></Input>
        <Input label="email" value={email}></Input>
      </Grid>
    </Card>
  );
}

function OpeningHoursWeek({
  week,
}: {
  week: Record<Weekday, OpeningInterval[]>;
}) {
  return (
    <Card>
      <Grid>
        <h3>Opening Hours</h3>
        {Object.entries(week).map((day) => {
          return (
            <OpeningHoursDay openingHours={day} key={day[0]}></OpeningHoursDay>
          );
        })}
      </Grid>
    </Card>
  );
}

function OpeningHoursDay({
  openingHours,
}: {
  openingHours: [string, OpeningInterval[]];
}) {
  const weekday = weekdayDictionary[Number(openingHours[0])];
  return (
    <Grid>
      {openingHours[1].map((interval) => {
        return (
          <Flex
            alignment={{ horizontal: "between" }}
            key={weekday + interval.opens}
          >
            <span>{weekday}</span>
            <Flex alignment={{ horizontal: "evenly", vertical: "center" }}>
              <Input
                value={interval.opens}
                maxLength={5}
                style={{ width: "4rem" }}
              ></Input>
              -
              <Input
                value={interval.closes}
                maxLength={5}
                style={{ width: "4rem" }}
              ></Input>
            </Flex>
          </Flex>
        );
      })}
    </Grid>
  );
}
