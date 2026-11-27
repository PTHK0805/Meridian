import { Plus } from "lucide-react";

const questions = [
  {
    question: "Is Meridian really free?",
    answer: "Yes. Meridian is free and open source under the MIT license. There is no account, subscription, or feature-locked paid tier.",
  },
  {
    question: "Does it work when the widget is hidden?",
    answer: "Yes. Closing the widget hides it to the system tray or macOS menu bar. Meeting reminders are scheduled natively, so they still arrive while the widget is hidden.",
  },
  {
    question: "Can I use my existing Google Calendar?",
    answer: "Yes. Paste a calendar's secret iCal address into Meridian. Its events appear alongside your own meetings, including all-day events, conference links, and repeating events.",
  },
  {
    question: "Where is my data stored?",
    answer: "Your timezone list, settings, meetings, and calendar cache are stored locally on your device. Meridian has no account system and no analytics. A connected Google Calendar feed is fetched directly from Google.",
  },
  {
    question: "Why does macOS ask for approval?",
    answer: "The macOS build is ad-hoc signed but not notarized, so it does not require a paid Apple Developer account. After opening the app once, approve it in System Settings → Privacy & Security → Open Anyway.",
  },
];

export function Faq() {
  return (
    <div className="faq-list">
      {questions.map((item, index) => (
        <details key={item.question} open={index === 0}>
          <summary>{item.question}<Plus size={19} aria-hidden="true" /></summary>
          <p>{item.answer}</p>
        </details>
      ))}
    </div>
  );
}
