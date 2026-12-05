import { Frame } from "@/components/bits";
import { BoundaryLine } from "@/components/disclaimer";
import { SHARE_LINE } from "@/lib/load";

export const metadata = { title: "FAQ" };

const faqs = [
  ["What does Load Line store?", "A day with a score from 1 to 10, a task count, a shift, and an optional note. A week file with the average, the task total, the day count, and the share sentence when the average is 8 or higher."],
  ["Who runs LOAD_WEEK?", "An admin or a staff member uses the button on the jobs page, or someone with the project folder runs npm run jobs. Saving a day only queues the job."],
  ["What is weekEnabled?", "A setting. When it is off, the job writes a skip to the audit log and does not create, change, or delete a week file. The week page still shows the live average."],
  ["Does 8.4 mean a diagnosis?", `No. 8.4 is 59 divided by 7, rounded to one decimal. ${SHARE_LINE} That sentence is a prompt to share the numbers, not a reading of anyone's health.`],
  ["Can staff delete my account?", "No. The delete action refuses anyone who is not an admin, even if a permission row were added later. Staff also cannot change roles."],
  ["Does the desk send email or take payment?", "No. Notices stay inside the app. Pricing pages publish rates and send you to the contact form. Messages are stored, not mailed."],
  ["Can I export?", "Yes. The CSV page downloads your days and your week files. Admin and staff can download every desk."],
  ["Is a future day allowed?", "No. The form and the server both refuse a date after today."],
];

export default function FaqPage() {
  return (
    <div className="wrap">
      <Frame kicker="FAQ" title="Straight answers about the file.">
        <div className="grid-2">
          {faqs.map(([question, answer]) => (
            <article key={question} className="card">
              <h2>{question}</h2>
              <p>{answer}</p>
            </article>
          ))}
        </div>
        <BoundaryLine />
      </Frame>
    </div>
  );
}
