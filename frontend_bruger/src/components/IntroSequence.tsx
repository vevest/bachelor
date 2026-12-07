import { useEffect, useState } from "react";
import { Button, Card, Icon } from "webcoreui/react";
import LanguageSelect from "./LanguageSelect";
import CheckboxCard from "./CheckboxCard";
import { setSetting, getSetting } from "../utils/localDB";
import { accommodations } from "../types/accommodation.type";

export default function IntroSequence() {
  const [stepcount, setStepcount] = useState(0);
  const [language, setLanguage] = useState("en");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function initializeSettings() {
      if ((await getSetting("introCompleted")) === true) {
        window.location.href = "/feed";
        return;
      }

      const savedLanguage = await getSetting("language");
      if (savedLanguage === undefined) {
        await setSetting("language", "en");
      } else {
        setLanguage(savedLanguage);
      }

      if ((await getSetting("accommodations")) === undefined) {
        await setSetting(
          "accommodations",
          Object.fromEntries(accommodations.map(({ id }) => [id, false])),
        );
      }

      setReady(true);
    }
    void initializeSettings().catch(console.error);
  }, []);

  async function nextStep() {
    if (stepcount === 1) {
      await setSetting("introCompleted", true);
      window.location.href = "/feed";
    } else {
      setStepcount(stepcount + 1);
    }
  }

  if (!ready) {
    return <p>Loading...</p>;
  }

  return (
    <>
      <section>
        {stepcount === 0 && (
          <>
            <Card secondary={true}>
              <h3>Welcome</h3>
              <p>Please choose your preferred language below</p>
            </Card>

            <LanguageSelect
              value={language}
              onChange={(key, value) => {
                setLanguage(value);
                return setSetting(key, value);
              }}
            />
          </>
        )}

        {stepcount === 1 && (
          <>
            <Card secondary={true}>
              <h3>Accommodations</h3>
              <p>Please choose the accommodations you are in need of</p>
            </Card>
            <Card>
              {accommodations.map((accommodation) => (
                <CheckboxCard
                  key={accommodation.id}
                  label={accommodation.label}
                  value={accommodation.id}
                />
              ))}
            </Card>
          </>
        )}
      </section>

      <Button
        onClick={() => void nextStep().catch(console.error)}
        theme="outline"
      >
        Next
        <Icon type="chevron-right" />
      </Button>
    </>
  );
}
