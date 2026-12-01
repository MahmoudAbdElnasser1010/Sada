import Link from "next/link";
import { EchoGlyph } from "@/components/Echo";
import { PageHead } from "@/components/PageHead";

export const metadata = { title: "How it works · Sada" };

const STEPS = [
  { name: "Proposed", text: "A department drafts a proposal and publishes it with a plain-language summary, the full document and an impact assessment." },
  { name: "Open", text: "Anyone can read it and respond, usually for 4 to 8 weeks. The closing date is fixed when the consultation opens." },
  { name: "Reviewing", text: "The department reads and analyses every response. Responses are grouped by theme and by who responded." },
  { name: "Response published", text: "The department publishes what it heard, what it decided and why, including where it did not follow public input." },
  { name: "In effect", text: "If adopted, the change takes effect on the published date. Sada links the final rule to the original consultation." },
];

const SECTIONS = [
  { id: "process", label: "How a consultation works" },
  { id: "respond", label: "How to respond" },
  { id: "assistant", label: "How the assistant works" },
  { id: "data", label: "Your data and privacy" },
  { id: "accessibility", label: "Accessibility" },
  { id: "help", label: "Help and contact" },
];

export default function HowPage() {
  return (
    <>
      <PageHead
        crumbs={[{ label: "How it works" }]}
        overline="About Sada"
        title="How Sada works"
        lede="The rules behind every consultation, what Sada's assistant can and can't do, and how your data is handled."
      />
      <div className="wrap page doc doc--2">
        <nav className="doc__index" aria-label="On this page">
          <p className="doc__index-title">On this page</p>
          <ol>
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.label}</a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="doc__body prose">
          <section id="process" className="doc-sec">
            <h2 className="h3">How a consultation works</h2>
            <ol className="steps-list">
              {STEPS.map((s, i) => (
                <li key={s.name}>
                  <span className="steps-list__n">{i + 1}</span>
                  <div>
                    <h3>{s.name}</h3>
                    <p>{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="respond" className="doc-sec">
            <h2 className="h3">How to respond</h2>
            <p>Responding takes about 5 minutes. You&rsquo;ll be asked for your overall view, the main reason for it, and optionally anything else the department should consider.</p>
            <p>You need to sign in with National ID to submit, so each person responds once. You can change your response until the consultation closes.</p>
            <p>
              <Link href="/consultations/">See all open consultations</Link>
            </p>
          </section>

          <section id="assistant" className="doc-sec">
            <h2 className="h3">
              <EchoGlyph size={18} /> How Sada&rsquo;s assistant works
            </h2>
            <p>The assistant is optional. Everything it finds can also be found by browsing or keyword search.</p>
            <div className="two-col">
              <div className="box box--yes">
                <h3>What it does</h3>
                <ul>
                  <li>Reads only consultations and official updates published on Sada</li>
                  <li>Explains why a consultation may affect you, labelled as its interpretation</li>
                  <li>Quotes the official text and links every finding to its source</li>
                  <li>Says when it can&rsquo;t answer, and what it can confirm instead</li>
                </ul>
              </div>
              <div className="box box--no">
                <h3>What it never does</h3>
                <ul>
                  <li>Speak for the government or make official statements</li>
                  <li>Predict what will be decided</li>
                  <li>Write or suggest your response</li>
                  <li>Save your situation or questions to an account</li>
                </ul>
              </div>
            </div>
          </section>

          <section id="data" className="doc-sec">
            <h2 className="h3">Your data and privacy</h2>
            <p>You can browse, search and ask without an account. Details you give the assistant are used for that search only.</p>
            <p>When you respond, your National ID confirms you are one person responding once. It is not shared with the department&rsquo;s analysts. Responses are published without your name unless you choose otherwise.</p>
          </section>

          <section id="accessibility" className="doc-sec">
            <h2 className="h3">Accessibility</h2>
            <p>Sada aims to meet WCAG 2.2 AA. Every page works with a keyboard and screen reader, and respects reduced-motion settings. An Arabic version with right-to-left layout is planned.</p>
          </section>

          <section id="help" className="doc-sec">
            <h2 className="h3">Help and contact</h2>
            <p>For questions about a specific proposal, contact the department named on its consultation page. For problems with Sada itself, use the &ldquo;Report a problem&rdquo; link on any page.</p>
          </section>
        </article>
      </div>
    </>
  );
}
