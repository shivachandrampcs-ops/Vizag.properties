import Link from "next/link";
import { Placeholder, type LegalSection } from "@/components/legal-page";
import { SITE_CONFIG } from "@/lib/utils";

/*
 * DRAFT — PENDING LEGAL REVIEW.
 * Shown as the "Terms & Conditions" section of the About page
 * (/about#terms-and-conditions) until a qualified legal professional has
 * reviewed it and every [placeholder] is completed.
 */

export const TERMS_ANCHOR = "terms-and-conditions";

const link = "text-brand-600 hover:text-brand-700";

const sections: LegalSection[] = [
  {
    id: "terms-acceptance",
    heading: "About these terms",
    body: (
      <>
        <p>
          These terms govern your use of {SITE_CONFIG.name} ({SITE_CONFIG.domain}
          ), operated by <Placeholder>Legal entity name</Placeholder>, having
          its registered office at{" "}
          <Placeholder>Registered office address</Placeholder>. By using the
          website, sending an enquiry or creating an account, you agree to these
          terms. If you do not agree, please do not use the website.
        </p>
        <p>
          Our{" "}
          <Link href="/about#privacy-policy" className={link}>
            Privacy Policy
          </Link>{" "}
          explains how we handle personal data and forms part of these terms.
        </p>
      </>
    ),
  },
  {
    id: "terms-our-service",
    heading: "What we do — and what we do not do",
    body: (
      <>
        <p>
          {SITE_CONFIG.name} is an online platform where builders, property
          owners and real estate agents (&ldquo;sellers&rdquo;) publish property
          listings, and where buyers can browse listings and contact sellers.
        </p>
        <p>
          Unless we expressly agree otherwise in writing, we are not a party to
          any transaction between a buyer and a seller, and we do not own, sell,
          or guarantee any listed property.{" "}
          <Placeholder>Confirm the business model — e.g. whether you act as a RERA-registered agent, charge fees or commissions, and your RERA agent registration number if applicable</Placeholder>
        </p>
        <p>
          Where the website describes a listing or seller as
          &ldquo;verified&rdquo;, this means{" "}
          <Placeholder>describe exactly what is checked and by whom</Placeholder>.
          It is not a guarantee of title, approvals, condition or price.
        </p>
      </>
    ),
  },
  {
    id: "terms-eligibility",
    heading: "Eligibility and accounts",
    body: (
      <ul>
        <li>You must be at least 18 years old and able to enter into a binding contract.</li>
        <li>
          Information you give us when registering must be accurate and kept up
          to date.
        </li>
        <li>
          Seller accounts are registered with a mobile number, which must be
          your own and is used to log in; adding an email address is optional.
          Each mobile number and email address can be used for only one
          account.
        </li>
        <li>
          You are responsible for keeping your login details confidential and
          for all activity under your account. Tell us promptly if you suspect
          unauthorised use.
        </li>
        <li>
          If you forget your password, you can reset it by email only if your
          account has a registered email address. Otherwise contact us from
          your registered mobile number; we may ask you to verify your identity
          before restoring access.{" "}
          <Placeholder>Describe the identity checks used for account recovery</Placeholder>{" "}
          We will never ask for your password.
        </li>
        <li>
          You can ask us to close your account at any time.{" "}
          <Placeholder>Describe how to request closure and what happens to live listings and enquiries</Placeholder>
        </li>
        <li>
          We may suspend or close accounts that breach these terms or that we
          reasonably believe are fraudulent.
        </li>
      </ul>
    ),
  },
  {
    id: "terms-buyers",
    heading: "For buyers",
    body: (
      <>
        <p>
          Listing information is provided by sellers. Before you pay any money
          or sign any agreement, you should independently verify the property,
          including title documents, approvals, RERA registration (where
          applicable) on the official Andhra Pradesh RERA website, measurements,
          price and the seller&apos;s identity. We recommend taking independent
          legal advice.
        </p>
        <p>
          When you send an enquiry, you agree that we may share your enquiry
          details with the relevant seller so that they can contact you.
        </p>
      </>
    ),
  },
  {
    id: "terms-sellers",
    heading: "For sellers",
    body: (
      <>
        <p>By listing a property, you confirm that:</p>
        <ul>
          <li>you own the property or are authorised by the owner to list it;</li>
          <li>
            the listing is accurate and not misleading, including price, area
            and the unit of measurement, location, availability status and
            amenities;
          </li>
          <li>
            you hold, and will display where required, any RERA registration
            and approvals required under the Real Estate (Regulation and
            Development) Act, 2016 and other applicable laws;
          </li>
          <li>
            you have the right to use every photo and description you upload;
            and
          </li>
          <li>you will respond to buyer enquiries honestly and lawfully.</li>
        </ul>
        <p>
          Listings are reviewed before they are published. We may edit the
          format of, decline, unpublish or remove any listing at our
          discretion, including where we receive a complaint. Approval of a
          listing does not mean we have verified its contents.
        </p>
        <p>
          You give us a non-exclusive, royalty-free licence to host, display,
          resize and promote the content you upload, for as long as it is
          listed on the website.
        </p>
      </>
    ),
  },
  {
    id: "terms-prohibited",
    heading: "Prohibited use",
    body: (
      <>
        <p>You must not use the website to:</p>
        <ul>
          <li>post false, misleading, fraudulent or duplicate listings;</li>
          <li>list property you have no right to sell or let;</li>
          <li>upload content that infringes anyone&apos;s rights or is unlawful, defamatory, obscene or harmful;</li>
          <li>impersonate any person or business;</li>
          <li>collect other users&apos; personal data, send spam, or use enquiry details for any purpose other than the enquiry;</li>
          <li>interfere with the website&apos;s security or operation, or access it by automated means without permission.</li>
        </ul>
      </>
    ),
  },
  {
    id: "terms-liability",
    heading: "Disclaimers and limitation of liability",
    body: (
      <>
        <p>
          The website is provided on an &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo; basis. We try to keep it accurate and available but
          do not promise that it will be error-free or uninterrupted.
        </p>
        <p>
          To the extent permitted by law, we are not liable for any loss arising
          from information supplied by sellers, from dealings between buyers
          and sellers, or from your reliance on any listing.{" "}
          <Placeholder>Legal review: liability cap and exclusions</Placeholder>
        </p>
        <p>
          You agree to indemnify us against claims arising from content you
          post or from your breach of these terms.{" "}
          <Placeholder>Legal review: indemnity wording</Placeholder>
        </p>
      </>
    ),
  },
  {
    id: "terms-complaints",
    heading: "Complaints and grievance officer",
    body: (
      <>
        <p>
          To report a listing, content you believe is unlawful, or any other
          complaint, contact our Grievance Officer:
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
          We will acknowledge and resolve complaints within{" "}
          <Placeholder>timelines — to be confirmed by legal counsel</Placeholder>.
          You can also reach us at{" "}
          <a href={`mailto:${SITE_CONFIG.email}`} className={link}>
            {SITE_CONFIG.email}
          </a>{" "}
          or{" "}
          <a href={`tel:${SITE_CONFIG.phoneRaw}`} className={link}>
            {SITE_CONFIG.phone}
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: "terms-law",
    heading: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India. Courts at{" "}
        <Placeholder>place of jurisdiction</Placeholder> will have exclusive
        jurisdiction, subject to any rights you have under applicable consumer
        protection law.
      </p>
    ),
  },
  {
    id: "terms-changes",
    heading: "Changes to these terms",
    body: (
      <p>
        We may update these terms from time to time. The &ldquo;Last
        updated&rdquo; date at the top shows when they were last changed.
        Continuing to use the website after a change means you accept the
        updated terms.
      </p>
    ),
  },
];

export const TERMS_TITLE = "Terms & Conditions";

export const TERMS_INTRO = (
  <p>
    Please read these terms carefully. They apply to everyone who uses{" "}
    {SITE_CONFIG.name}, whether you are looking for a property or listing
    one.
  </p>
);

export const TERMS_SECTIONS = sections;
