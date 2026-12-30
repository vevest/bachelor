import { useEffect, useRef, useState } from "react";
import { Button, Card, Flex, Grid, Icon, Progress } from "webcoreui/react";
import LanguageSelect from "./LanguageSelect";
import PreferenceGrid from "./PreferenceGrid";
import { getSetting, setSetting } from "../utils/localDB";
import type { localSettings } from "../types/localSettings.type";

type Preferences = Pick<localSettings, "language" | "accommodations">;

export default function IntroSequence() {
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState<Preferences | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    async function loadPreferences() {
      if (await getSetting("introCompleted")) {
        window.location.replace("/feed");
        return;
      }

      const [language, accommodations] = await Promise.all([
        getSetting("language"),
        getSetting("accommodations"),
      ]);
      setPreferences({ language: language ?? "en", accommodations: accommodations ?? [] });
    }

    loadPreferences().catch(() => setError("Could not load preferences. Please reload the page."));
  }, []);

  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  async function save<K extends keyof Preferences>(key: K, value: localSettings[K]) {
    if (!preferences || saving) return;
    setSaving(true);
    setError("");
    try {
      await setSetting(key, value);
      setPreferences({ ...preferences, [key]: value });
    } catch {
      setError("Could not save your choice. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function nextStep() {
    if (!preferences || saving) return;
    setSaving(true);
    setError("");
    try {
      if (step === 1) {
        await setSetting("language", preferences.language);
        setStep(2);
      } else {
        await setSetting("accommodations", preferences.accommodations);
        await setSetting("introCompleted", true);
        window.location.replace("/feed");
      }
    } catch {
      setError("Could not save your preferences. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (!preferences) {
    return error ? <p role="alert">{error}</p> : <p role="status">Loading preferences…</p>;
  }

  const first = step === 1;
  const count = preferences.accommodations.length;

  return (
    <Card className={first ? "intro-language" : undefined}>
      <Grid gap="default">
        <Grid gap="xs">
          <small>Step {step} of 2</small>
          <Progress value={step * 50} color="var(--w-color-info)" />
        </Grid>
        <Grid gap="sm">
          <h1 ref={heading} tabIndex={-1}>{first ? "Welcome" : "What do you need?"}</h1>
          <p>
            {first
              ? "Choose your preferred language. You can change it later in Settings."
              : "Select anything you need, or leave all options unselected to see every service."}
          </p>
        </Grid>
        {first ? (
          <LanguageSelect value={preferences.language} onChange={save} disabled={saving} />
        ) : (
          <PreferenceGrid
            selected={preferences.accommodations}
            disabled={saving}
            onChange={(ids) => save("accommodations", ids)}
          />
        )}
        {error && <p role="alert">{error}</p>}
        <Flex wrap="wrap" gap="sm" alignment={{ horizontal: first ? "end" : "between" }}>
          {!first && (
            <Button theme="flat" disabled={saving} onClick={() => setStep(1)}>
              <Icon type="chevron-left" size={16} />
              Back
            </Button>
          )}
          <Button theme="info" disabled={saving} onClick={nextStep}>
            {first ? "Continue" : count ? "Show services" : "Show all services"}
            <Icon type="chevron-right" size={16} />
          </Button>
        </Flex>
      </Grid>
    </Card>
  );
}
