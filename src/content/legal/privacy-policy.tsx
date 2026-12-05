import Link from "next/link";
import { Placeholder, type LegalSection } from "@/components/legal-page";
import { SITE_CONFIG } from "@/lib/utils";

/*
 * DRAFT — PENDING LEGAL REVIEW.
 * Shown as the "Privacy Policy" section of the About page (/about#privacy-policy).
 * Reviewer: confirm which provisions of the Digital Personal Data Protection
 * Act, 2023 and the DPDP Rules are in force on the publication date, and
 * complete every [placeholder].
 */

export const PRIVACY_ANCHOR = "privacy-policy";

const sections: LegalSection[] = [
  {
    id: "privacy-who-we-are",
    heading: "Who we are",
    body: (
      <>
        <p>
          {SITE_CONFIG.name} ({SITE_CONFIG.domain}) is operated by{" "}
          <Placeholder>Legal entity name</Placeholder>, having its registered
          office at <Placeholder>Registered office address</Placeholder>{" "}
          (&ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;). For the
          purposes of the Digital Personal Data Protection Act, 2023 (&ldquo;DPDP
          Act&rdquo;), we are the Data Fiduciary for the personal data described
          in this policy.
        </p>
        <p>
          {SITE_CONFIG.name} is an online platform where builders, property
          owners and real estate agents (&ldquo;sellers&rdquo;) list properties
          in and around Visakhapatnam, and where buyers can browse listings and
          send enquiries.
        </p>
      </>
    ),
  },
  {
    id: "privacy-data-we-collect",
    heading: "Personal data we collect",
    body: (
      <>
        <p>
          <strong>When you send an enquiry</strong> (for example through a
          contact or consultation form): your name, mobile number, email address
          (if you provide it), budget, preferred location, property type, your
          message and the property you enquired about.
        </p>
        <p>
          <strong>When you register as a seller</strong>: your name, company or
          business name, mobile number (used to log in), WhatsApp number,
          email address (optional), city, locality, address, account type
          (builder, owner or agent) and password. Passwords are stored only in
          hashed form; we cannot read them.
        </p>
        <p>
          <strong>When you list a property</strong>: the listing details you
          enter (such as price, area, address, location coordinates, RERA ID and
          approval information), photographs you upload and the profile
          information you choose to show to buyers.
        </p>
        <p>
          <strong>When you sign in or reset your password</strong>: to protect
          accounts we count recent login, registration and password-reset
          attempts. These counters are stored against a one-way (non-reversible)
          code derived from your IP address, mobile number or email address -
          not the values themselves - and are cleared automatically about a day
          after the counting period ends. If you ask for a password reset, we
          store a one-way code of the reset link (not the link itself), when it
          expires (30 minutes) and when it was used.
        </p>
        <p>
          <strong>Automatically</strong>: your IP address and basic request
          information (used for security, abuse prevention and rate limiting),
          a login session cookie for signed-in users, and website usage
          information collected through Google Analytics (see{" "}
          <a href="#privacy-cookies" className="text-brand-600 hover:text-brand-700">
            Cookies and analytics
          </a>
          ).
        </p>
      </>
    ),
  },
  {
    id: "privacy-how-we-use",
    heading: "How we use your personal data",
    body: (
      <>
        <p>We use personal data only for the following purposes:</p>
        <ul>
          <li>
            To respond to your enquiry and to put you in touch with the seller
            of the property you are interested in, by phone, WhatsApp or email.
          </li>
          <li>
            To create and manage seller accounts, review listings before they
            are published and display approved listings.
          </li>
          <li>
            To let you log in with your mobile number or email address and, if
            you registered an email address, to send you a password reset link
            when you ask for one.
          </li>
          <li>
            To keep the platform secure, prevent spam and fraud, and enforce our{" "}
            <Link href="/about#terms-and-conditions" className="text-brand-600 hover:text-brand-700">
              Terms &amp; Conditions
            </Link>
            .
          </li>
          <li>To understand how the website is used and to improve it.</li>
          <li>To comply with applicable law and lawful requests from authorities.</li>
        </ul>
        <p>
          We process your personal data on the basis of the consent you give
          when you submit a form or create an account, or where otherwise
          permitted by law. <Placeholder>Legal review: confirm the lawful basis for each purpose, including any &ldquo;legitimate uses&rdquo; relied on</Placeholder>
        </p>
        <p>
          We do not sell your personal data.{" "}
          <Placeholder>Confirm whether enquiries are used for marketing calls or messages, and if so describe the opt-out</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: "privacy-sharing",
    heading: "Who we share it with",
    body: (
      <>
        <ul>
          <li>
            <strong>Sellers</strong>: when you enquire about a listing, your
            enquiry details (including your name and mobile number) are shared
            with the builder, owner or agent who listed that property so they
            can contact you.
          </li>
          <li>
            <strong>Service providers who process data on our behalf</strong>,
            including website hosting, database hosting, image storage and
            delivery (Cloudinary), website analytics (Google Analytics),
            workflow automation used to route enquiries, map display
            (OpenStreetMap map tiles) and email delivery for password reset
            links (Resend).{" "}
            <Placeholder>Confirm the full list of providers and where they process data</Placeholder>
          </li>
          <li>
            <strong>Authorities</strong>, where we are required to do so by law
            or to protect the rights and safety of our users or others.
          </li>
        </ul>
        <p>
          Some of these providers may store or process data outside India.{" "}
          <Placeholder>Legal review: confirm cross-border transfer position</Placeholder>
        </p>
        <p>
          Information you publish in a listing (for example photos, price and
          seller profile details) is visible to anyone who visits the website.
        </p>
      </>
    ),
  },
  {
    id: "privacy-retention",
    heading: "How long we keep it",
    body: (
      <p>
        We keep personal data only for as long as it is needed for the purposes
        above or as required by law. Enquiry data is kept for{" "}
        <Placeholder>retention period for enquiries</Placeholder>; seller
        account and listing data is kept while the account is active and for{" "}
        <Placeholder>retention period after account closure</Placeholder>{" "}
        afterwards. When data is no longer needed, we delete it or make it
        anonymous.
      </p>
    ),
  },
  {
    id: "privacy-security",
    heading: "How we protect it",
    body: (
      <p>
        We use reasonable security safeguards, including encrypted (HTTPS)
        connections, hashed passwords, limits on repeated login and password
        reset attempts, single-use password reset links that expire after 30
        minutes, and review of new listings before they are published.{" "}
        <Placeholder>Describe other organisational safeguards, e.g. who can access enquiry data</Placeholder>{" "}
        No system is completely
        secure. If a personal data breach occurs, we will act in accordance with
        applicable law, including notifying affected users and authorities
        where required.
      </p>
    ),
  },
  {
    id: "privacy-your-rights",
    heading: "Your rights",
    body: (
      <>
        <p>Subject to applicable law, you can:</p>
        <ul>
          <li>ask for a summary of the personal data we hold about you and how it is used;</li>
          <li>ask us to correct, complete, update or erase your personal data;</li>
          <li>withdraw your consent at any time (this does not affect processing already carried out);</li>
          <li>raise a grievance with us, as described below; and</li>
          <li>nominate another person to exercise your rights in the event of your death or incapacity.</li>
        </ul>
        <p>
          Sellers can update most of their account and listing details, and
          change their password, from their dashboard. To close your account or
          ask us to erase your data, contact us using the details below.{" "}
          <Placeholder>Describe the account closure / erasure procedure and what is kept afterwards (e.g. records required by law)</Placeholder>{" "}
          We may need to verify your identity before acting on a request.
        </p>
        <p>
          If you are not satisfied with our response, you may be able to
          complain to the Data Protection Board of India.{" "}
          <Placeholder>Legal review: confirm availability and procedure on the publication date</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: "privacy-cookies",
    heading: "Cookies and analytics",
    body: (
      <>
        <p>
          <strong>Essential cookie</strong>: when you sign in, we set a secure
          session cookie that keeps you logged in for up to 7 days. The website
          cannot work for signed-in users without it.
        </p>
        <p>
          <strong>Analytics</strong>: we use Google Analytics to understand how
          visitors use the website (for example which pages are viewed). Google
          Analytics uses cookies and collects information such as your device,
          browser and approximate location. You can block these cookies in your
          browser settings or with Google&apos;s opt-out browser add-on.{" "}
          <Placeholder>Legal review: confirm whether a consent banner is required</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: "privacy-children",
    heading: "Children",
    body: (
      <p>
        This website is intended for adults. We do not knowingly collect
        personal data from anyone under 18 years of age. If you believe a child
        has given us personal data, please contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "privacy-contact",
    heading: "Contact and grievance officer",
    body: (
      <>
        <p>
          For questions, requests or complaints about your personal data,
          contact our Grievance Officer:
        </p>
        <ul>
          <li>
            Name: <Placeholder>Grievance Officer name</Placeholder>
          </li>
          <li>
            Email: <Placeholder>Grievance Officer email</Placeholder>
          </li>
          <li>
            Address: <Placeholder>Postal address for grievances</Placeholder>
          </li>
        </ul>
        <p>
          You can also reach us at{" "}
          <a href={`mailto:${SITE_CONFIG.email}`} className="text-brand-600 hover:text-brand-700">
            {SITE_CONFIG.email}
          </a>{" "}
          or{" "}
          <a href={`tel:${SITE_CONFIG.phoneRaw}`} className="text-brand-600 hover:text-brand-700">
            {SITE_CONFIG.phone}
          </a>
          . We will respond within{" "}
          <Placeholder>response time — to be confirmed by legal counsel</Placeholder>.
        </p>
      </>
    ),
  },
  {
    id: "privacy-changes",
    heading: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. The &ldquo;Last
        updated&rdquo; date at the top shows when it was last changed. Where
        changes are significant, we will take reasonable steps to let you know.
      </p>
    ),
  },
];

export const PRIVACY_TITLE = "Privacy Policy";

export const PRIVACY_INTRO = (
  <p>
    This policy explains how {SITE_CONFIG.name} collects, uses, shares and
    protects your personal data when you use our website, send an
    enquiry, or list a property. It is written with reference to the
    Information Technology Act, 2000 and its rules, and the Digital
    Personal Data Protection Act, 2023 and the rules made under it, to
    the extent they are in force.
  </p>
);

export const PRIVACY_SECTIONS = sections;
