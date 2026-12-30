import { useEffect, useState } from "react";
import { Badge, Button, Card, Flex, Grid } from "webcoreui/react";
import LanguageSelect from "./LanguageSelect";
import { getSetting, setSetting } from "../utils/localDB";
import PreferenceGrid from "./PreferenceGrid";
import type { localSettings } from "../types/localSettings.type";

type Preferences = Pick<localSettings, "language" | "accommodations">;

export default function SettingsDashboard() {
  const [settings, setSettings] = useState<Preferences | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadSettings() {
      const [language, saved] = await Promise.all([
        getSetting("language"),
        getSetting("accommodations"),
      ]);
      setSettings({ language: language ?? "en", accommodations: saved ?? [] });
    }

    loadSettings().catch(() => setLoadError(true));
  }, []);

  async function save<K extends keyof Preferences>(key: K, value: localSettings[K]) {
    if (!settings || saving) return;
    setSaving(true);
    setMessage("");
    try {
      await setSetting(key, value);
      setSettings({ ...settings, [key]: value });
      setMessage("Saved on this device.");
    } catch {
      setMessage("Could not save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loadError) return <p role="alert">Could not load settings. Please reload the page.</p>;
  if (!settings) return <p role="status">Loading settings…</p>;

  const selected = settings.accommodations;

  return (
    <main className="settings-page">
      <Grid gap="default">
        <Grid gap="xs">
          <h1>Settings</h1>
          <p role="status">
            {saving ? "Saving…" : message || "Changes are saved automatically on this device."}
          </p>
        </Grid>

        <Card>
          <Grid gap="sm">
            <h2>Language</h2>
            <LanguageSelect value={settings.language} onChange={save} disabled={saving} />
          </Grid>
        </Card>

        <Card>
          <Grid gap="md">
            <Flex wrap="wrap" gap="sm" alignment={{ horizontal: "between", vertical: "center" }}>
              <h2>What you need</h2>
              <Badge theme="secondary" rounded>{selected.length} selected</Badge>
            </Flex>
            <p>Choose what you need to filter your feed. Leave everything unselected to see all services.</p>
            <PreferenceGrid
              selected={selected}
              disabled={saving}
              onChange={(ids) => save("accommodations", ids)}
            />
            {selected.length > 0 && (
              <Flex alignment={{ horizontal: "end" }}>
                <Button theme="flat" disabled={saving} onClick={() => save("accommodations", [])}>
                  Clear selection
                </Button>
              </Flex>
            )}
          </Grid>
        </Card>
      </Grid>
    </main>
  );
}
