import type { Metadata } from "next";

import { LegalContent } from "@/components/legal-content";
import { PageHero } from "@/components/page-hero";
import { getDealershipSettings } from "@/lib/data/repository";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "How Meridian Motors collects, uses and protects personal information submitted through this website and in the course of business.",
  alternates: { canonical: "/privacy-policy" },
};

export default async function PrivacyPolicyPage() {
  const settings = await getDealershipSettings();

  return (
    <>
      <PageHero
        eyebrow="Legal"
        breadcrumb="Privacy policy"
        title="Privacy"
        accent="policy."
        description="A plain-language explanation of what we collect, why we collect it and the choices you have."
      />
      <LegalContent
        updated={formatDate("2026-10-01")}
        intro={`${settings.dealershipName} respects your privacy. This policy explains how we handle personal information when you use this website, contact us, or buy a vehicle from us. We keep our data practices deliberately simple.`}
        sections={[
          {
            title: "Who we are",
            body: (
              <p>
                {settings.dealershipName} is an independent vehicle dealership
                located at {settings.address}, {settings.city}, {settings.country}.
                For the purposes of applicable data-protection law, we are the
                controller of the personal information described here.
              </p>
            ),
          },
          {
            title: "Information we collect",
            body: (
              <>
                <p>We collect only what we need to respond to you and run the business:</p>
                <ul>
                  <li>
                    Contact details you submit through an enquiry form — your
                    name, phone number, email address and message.
                  </li>
                  <li>
                    Vehicle details and correspondence relating to a purchase,
                    trade-in, inspection or finance introduction.
                  </li>
                  <li>
                    Technical information such as your IP address and browser
                    type, where required for security, rate limiting and
                    diagnosing faults.
                  </li>
                  <li>
                    Records of your communications with our team, so we can pick
                    up where we left off.
                  </li>
                </ul>
                <p>
                  We do not ask for payment-card details through this website.
                  Payments are completed in person or through your bank.
                </p>
              </>
            ),
          },
          {
            title: "How we use your information",
            body: (
              <ul>
                <li>To respond to enquiries and arrange viewings or test drives.</li>
                <li>To source vehicles, prepare quotations and complete transactions.</li>
                <li>To introduce you to finance or insurance partners at your request.</li>
                <li>To keep records required by law, including vehicle transfers.</li>
                <li>To protect the website from spam, abuse and fraudulent enquiries.</li>
              </ul>
            ),
          },
          {
            title: "Legal bases",
            body: (
              <p>
                Depending on the context, we rely on your consent (for example,
                when you send an enquiry), the performance of a contract (when
                you buy a vehicle), our legitimate interests in operating and
                securing the business, and compliance with legal obligations.
                Where we rely on consent, you may withdraw it at any time.
              </p>
            ),
          },
          {
            title: "Sharing",
            body: (
              <p>
                We do not sell personal information. We share it only with
                service providers who help us operate — hosting, database and
                email providers, inspection partners, transport providers, and
                finance or insurance partners you have asked us to involve — and
                with authorities where the law requires it. Providers are only
                given what they need to perform their task.
              </p>
            ),
          },
          {
            title: "Retention",
            body: (
              <p>
                Enquiries are kept for as long as needed to deal with your
                request and maintain a reasonable record of our correspondence.
                Transaction and vehicle records are kept for the period required
                by Tanzanian law and for as long as needed to support warranties.
                When information is no longer needed, it is deleted or
                irreversibly anonymised.
              </p>
            ),
          },
          {
            title: "Security",
            body: (
              <p>
                Access to enquiry and vehicle data is restricted to authorised
                staff. Administrative access requires an authenticated account,
                and sensitive operations are verified server-side. Data in
                transit is encrypted. No system can be guaranteed perfectly
                secure, but we take these obligations seriously and review our
                practices as the business grows.
              </p>
            ),
          },
          {
            title: "Cookies",
            body: (
              <p>
                The public website uses only the storage necessary to function.
                If you sign in to the dealer area, a secure, HttpOnly session
                cookie keeps you signed in for a limited period. We do not use
                advertising trackers or sell audience data.
              </p>
            ),
          },
          {
            title: "Your rights",
            body: (
              <>
                <p>
                  Subject to applicable law, you may request access to the
                  personal information we hold about you, ask us to correct or
                  delete it, object to certain processing, or withdraw consent.
                </p>
                <p>
                  To exercise any of these rights, email{" "}
                  <a href={`mailto:${settings.email}`}>{settings.email}</a> or
                  call the showroom. We may need to verify your identity before
                  acting on a request.
                </p>
              </>
            ),
          },
          {
            title: "Changes",
            body: (
              <p>
                We may update this policy as our practices or the law change.
                The version published here, with the date shown, is the current
                version. Material changes will be highlighted on this page.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
