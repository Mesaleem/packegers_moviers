import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import { useSettings } from '../lib/settings'

/*
 * DRAFT privacy notice, written for India's Digital Personal Data Protection Act, 2023.
 * It describes what this website actually collects and does. Have it reviewed by a lawyer before launch.
 */
export default function Privacy() {
  const s = useSettings()
  const contact = s.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : <Link to="/contact">our contact form</Link>

  return (
    <>
      <PageHero eyebrow="Legal" title="Privacy policy" text="How we use the details you share with us on this website." crumb="Privacy policy" />
      <section className="section">
        <div className="container container--narrow prose">
          <p className="muted" style={{ fontSize: 14 }}>Last updated: 30 November 2026 · Draft pending legal review</p>

          <h2>Who we are</h2>
          <p>
            This website is run by {s.name}{s.address ? `, ${s.address}` : ''}. For questions about your personal data, contact us via {contact}.
          </p>

          <h2>What we collect</h2>
          <p>When you ask for a quote or callback, we collect:</p>
          <ul>
            <li>your name and mobile number;</li>
            <li>where you are moving from and to, the type and size of the move, and any extras you choose (vehicle, storage);</li>
            <li>when you would like us to call you;</li>
            <li>if you use the contact form, your email address and your message.</li>
          </ul>
          <p>
            We also record the date and time of your request and your device's IP address, to protect the form from spam and abuse.
            If enabled, optional Google Analytics measures page visits, loading speed, layout stability, responsiveness and enquiry actions after you allow it. You can change this choice in the footer. We do not send your form entries to Analytics.
          </p>

          <h2>Why we use it</h2>
          <p>
            Only to respond to your enquiry: to call or WhatsApp you about your move, prepare a quote and, if you book, carry out the
            move. You give consent by ticking the box on the form. We do not sell your details or share them for marketing.
          </p>

          <h2>Who can see it</h2>
          <p>
            Our own staff who handle enquiries. If you book, the crew and any transport partner doing your move receive only what they
            need to do the job, such as addresses and a contact number.
          </p>

          <h2>How long we keep it</h2>
          <p>
            Enquiries that do not lead to a booking are deleted within 12 months. Records of completed moves are kept as long as tax and
            accounting law requires.
          </p>

          <h2>Your rights</h2>
          <p>
            You can ask us to show, correct or delete your details, or withdraw your consent, at any time via {contact}. Withdrawing consent stops future calls; it does not affect a move already
            completed. If you are not satisfied with our reply, you can complain to the Data Protection Board of India.
          </p>

          <h2>Changes</h2>
          <p>If we change how we use your details, we will update this page and the date above.</p>
        </div>
      </section>
    </>
  )
}
