
import { useEffect, useState } from "react";
import {
  Bell,
  Mail,
  Tag,
  Package,
  RotateCcw,
  Check,
} from "lucide-react";

const STORAGE_KEY = "north-account-preferences";

const DEFAULT_PREFERENCES = {
  emailNotifications: true,
  promotionalEmails: false,
  productUpdates: true,
};

const preferenceOptions = [
  {
    key: "emailNotifications",
    title: "Email Notifications",
    description:
      "Receive important account-related updates and notifications through email.",
    icon: Mail,
  },
  {
    key: "promotionalEmails",
    title: "Promotional Emails",
    description:
      "Receive exclusive offers, discounts, seasonal sales and special promotions.",
    icon: Tag,
  },
  {
    key: "productUpdates",
    title: "Product Updates",
    description:
      "Stay informed about new arrivals, product launches and collection updates.",
    icon: Package,
  },
];

function PreferenceToggle({ enabled, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-200 ${
        enabled ? "bg-[#66734A]" : "bg-[#D6D1C8]"
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 ${
          enabled ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function AccountPreferencesPage() {
  const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
  const [savedPreferences, setSavedPreferences] = useState(DEFAULT_PREFERENCES);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);

      if (stored) {
        const parsed = JSON.parse(stored);

        const loaded = {
          emailNotifications:
            typeof parsed.emailNotifications === "boolean"
              ? parsed.emailNotifications
              : DEFAULT_PREFERENCES.emailNotifications,
          promotionalEmails:
            typeof parsed.promotionalEmails === "boolean"
              ? parsed.promotionalEmails
              : DEFAULT_PREFERENCES.promotionalEmails,
          productUpdates:
            typeof parsed.productUpdates === "boolean"
              ? parsed.productUpdates
              : DEFAULT_PREFERENCES.productUpdates,
        };

        setPreferences(loaded);
        setSavedPreferences(loaded);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  const hasChanges =
    JSON.stringify(preferences) !== JSON.stringify(savedPreferences);

  const handleToggle = (key) => {
    setPreferences((current) => ({
      ...current,
      [key]: !current[key],
    }));

    setShowSuccess(false);
    setSaveError("");
  };

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      setSavedPreferences({ ...preferences });
      setShowSuccess(true);
      setSaveError("");
    } catch {
      setShowSuccess(false);
      setSaveError("Unable to save preferences. Please try again.");
    }
  };

  const handleReset = () => {
    setPreferences({ ...DEFAULT_PREFERENCES });
    setShowSuccess(false);
    setSaveError("");
  };

  if (!isLoaded) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-7 w-7 animate-spin rounded-full border-2 border-[#DED7CB] border-t-[#66734A]" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Page Header */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2 text-[#66734A]">
          <Bell size={19} />
          <span className="text-xs font-semibold uppercase tracking-[0.15em]">
            Account Settings
          </span>
        </div>

        <h1 className="text-2xl font-semibold text-[#292B25]">
          Account Preferences
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#77776F]">
          Manage the emails and updates you receive from NØRTH.
          Customize your communication preferences at any time.
        </p>
      </div>

      {/* Preference Card */}
      <section className="overflow-hidden border border-[#DED7CB] bg-white">
        <div className="border-b border-[#DED7CB] bg-[#F3EDE3]/60 px-5 py-4 sm:px-6">
          <h2 className="text-sm font-semibold text-[#292B25]">
            Communication Preferences
          </h2>
          <p className="mt-1 text-xs text-[#77776F]">
            Choose which emails you would like to receive.
          </p>
        </div>

        <div className="divide-y divide-[#EEE9E0] px-5 sm:px-6">
          {preferenceOptions.map((option) => {
            const Icon = option.icon;

            return (
              <div
                key={option.key}
                className="flex items-center justify-between gap-5 py-6"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center bg-[#F3EDE3] text-[#66734A]">
                    <Icon size={19} />
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-sm font-medium text-[#292B25]">
                      {option.title}
                    </h3>
                    <p className="mt-1 max-w-xl text-xs leading-5 text-[#77776F]">
                      {option.description}
                    </p>
                  </div>
                </div>

                <PreferenceToggle
                  enabled={preferences[option.key]}
                  onChange={() => handleToggle(option.key)}
                />
              </div>
            );
          })}
        </div>
      </section>

      {/* Information */}
      <div className="mt-5 border border-[#DED7CB] bg-[#F3EDE3]/50 p-4">
        <p className="text-xs leading-5 text-[#77776F]">
          These settings save your communication preferences in this
          browser. Actual email delivery will be supported when the
          notification delivery system is implemented.
        </p>
      </div>

      {/* Error */}
      {saveError && (
        <p className="mt-4 text-sm text-[#C44D4D]">
          {saveError}
        </p>
      )}

      {/* Actions */}
      <div className="mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={handleReset}
          disabled={!hasChanges}
          className="flex items-center justify-center gap-2 py-3 text-sm font-medium text-[#77776F] transition hover:text-[#292B25] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw size={15} />
          Reset to Defaults
        </button>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          {showSuccess && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-[#54805B]">
              <Check size={15} />
              Preferences saved
            </span>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges}
            className="w-full bg-[#66734A] px-7 py-3 text-sm font-medium text-white transition hover:bg-[#56613E] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            Save Changes
          </button>
        </div>
      </div>

      {hasChanges && (
        <p className="mt-3 text-right text-xs text-[#77776F]">
          You have unsaved changes.
        </p>
      )}
    </div>
  );
}

export default AccountPreferencesPage;
