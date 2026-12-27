
import { useState } from "react";
import { ArrowRight, LoaderCircle, CheckCircle2, AlertCircle } from "lucide-react";

import { subscribeToNewsletter } from "../../features/newsLetter/newsLetterApi";

function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState({
    type: "",
    message: "",
  });

  async function handleSubmit(e) {
    e.preventDefault();

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail) return;

    try {
      setIsLoading(true);
      setFeedback({ type: "", message: "" });

      const response = await subscribeToNewsletter(normalizedEmail);

      setFeedback({
        type: "success",
        message: response.message,
      });

      setEmail("");
    } catch (error) {
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="bg-[#E4D9C8] px-6 py-20 sm:px-10 lg:px-16">
      <div className="mx-auto max-w-3xl text-center">

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#66734A]">
          Stay Connected
        </p>

        <h2 className="text-3xl font-semibold text-[#292B25] sm:text-4xl">
          A Little Something in Your Inbox
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#77776F]">
          Subscribe to receive updates on new collections, thoughtfully
          selected products, and special offers.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
        >
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email address"
            required
            disabled={isLoading}
            className="min-w-0 flex-1 border border-[#DED7CB] bg-white px-5 py-4 text-sm text-[#292B25] outline-none focus:border-[#66734A] disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={isLoading || !email.trim()}
            className="flex items-center justify-center gap-2 bg-[#66734A] px-7 py-4 text-sm font-medium text-white transition hover:bg-[#292B25] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Subscribing...
              </>
            ) : (
              <>
                Subscribe
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        {feedback.message && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-5 flex items-center justify-center gap-2 text-sm ${
              feedback.type === "success"
                ? "text-[#54805B]"
                : "text-red-600"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertCircle size={17} />
            )}

            {feedback.message}
          </div>
        )}

        <p className="mt-4 text-xs text-[#77776F]">
          By subscribing, you agree to receive our email updates.
        </p>
      </div>
    </section>
  );
}

export default NewsletterSection;
