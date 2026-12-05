import { Frame } from "@/components/bits";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div className="wrap">
      <Frame kicker="Accessibility" title="The scale is readable, and the controls are labeled.">
        <div className="prose">
          <p>
            Pages use a skip link, visible focus, and form labels tied to their fields. The 1–10 scale has a text
            alternative that names the selected score. Tables keep header cells.
          </p>
          <p>
            Warm gray and charcoal are both available from the theme control in the bar. The rust underline stays in
            both themes so the product mark does not depend on color alone: the word Load Line is also text.
          </p>
          <p>
            Scores use numerals, not color only. A heavy day still prints the number. Week files print the average and
            the task total as text. A print control hides the navigation.
          </p>
          <p>
            If a page fails, the error view offers a retry and a link to the server-error explanation. The forbidden
            page explains a role limit in words.
          </p>
        </div>
      </Frame>
    </div>
  );
}
