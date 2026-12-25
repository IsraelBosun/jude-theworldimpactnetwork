import FeedbackForm from "./FeedbackForm";

const title = "Share Your 2026 Feedback";
const description =
  "Tell us how the year with TMMF has been, what changed for you, and what we should do better. It takes about 3 minutes.";

export const metadata = {
  title,
  description,
  openGraph: { title, description, images: ["/hero.png"] },
};

export default function FeedbackPage() {
  return <FeedbackForm />;
}
