import { useEffect, useState } from "react";
import { Card } from "webcoreui/react";
import CheckboxCard from "./CheckboxCard";
import LanguageSelect from "./LanguageSelect";
import { getSetting, setSetting } from "../utils/localDB";
import { accommodations } from "../types/accommodation.type";
import type { localSettings } from "../types/localSettings.type";

export default function SettingsDashboard() {
  const [settings, setSettings] = useState<localSettings | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      const [language, savedAccommodations] = await Promise.all([
        getSetting("language"),
        getSetting("accommodations"),
      ]);

      setSettings({
        language: language ?? "en",
        accommodations: savedAccommodations ?? [],
        introCompleted: true,
      });
    }

    loadSettings().catch((error) => {
      console.error(error);
      setError(true);
    });
  }, []);

  if (error) return <p>Could not load settings. Please reload the page.</p>;
  if (!settings) return <p>Loading settings…</p>;

  return (
    <section>
      <Card title="Language" secondary>
        <LanguageSelect
          value={settings.language}
          onChange={(key, value) => {
            setSetting(key, value).catch(console.error);
          }}
        />
      </Card>

      <Card title="What you need" secondary>
        <form
          onChange={(e) => {
            const data = Object.fromEntries(new FormData(e.currentTarget));
            setSetting("accommodations", Object.keys(data));
          }}
        >
          {accommodations.map((accommodation) => {
            console.log(settings.accommodations);
            return (
              <CheckboxCard
                key={accommodation.id}
                label={accommodation.label}
                value={accommodation.id}
                checked={
                  settings.accommodations.includes(accommodation.id) ?? false
                }
              />
            );
          })}
        </form>
      </Card>
    </section>
  );
}
