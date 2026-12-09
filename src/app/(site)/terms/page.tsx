import type { Metadata } from "next";

import { LegalContent } from "@/components/legal-content";
import { PageHero } from "@/components/page-hero";
import { getDealershipSettings } from "@/lib/data/repository";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of use",
  description:
    "The terms that apply to use of the Meridian Motors website and to enquiries, viewings and vehicle purchases.",
  alternates: { canonical: "/terms" },
};

export default async function TermsPage() {
  const settings = await getDealershipSettings();

  return (
    <>
      <PageHero
        eyebrow="Legal"
        breadcrumb="Terms of use"
        title="Terms of"
        accent="use."
        description="The ground rules for using this website and for the information published on it."
      />
      <LegalContent
        updated={formatDate("2026-10-01")}
        intro={`These terms apply to your use of the ${settings.dealershipName} website. By browsing the site or sending an enquiry, you accept them. They do not replace the written sale agreement that applies to an actual vehicle purchase.`}
        sections={[
          {
            title: "Website use",
            body: (
              <p>
                You may use this website for lawful, personal purposes related
                to browsing our inventory and contacting us. You must not
                attempt to gain unauthorised access to administrative areas,
                interfere with the site&apos;s operation, scrape content at scale,
                or use it to send unlawful, misleading or abusive material.
              </p>
            ),
          },
          {
            title: "Vehicle information and pricing",
            body: (
              <>
                <p>
                  We take care to describe vehicles accurately, including
                  specification, mileage, condition and history. Photographs are
                  of the actual vehicle unless clearly labelled otherwise.
                </p>
                <p>
                  Even so, listings are summaries. Prices, availability and
                  specification may change, and an error may occasionally occur.
                  The details confirmed in your written quotation and sale
                  agreement prevail over the website. Prices are quoted in
                  Tanzanian shillings unless stated otherwise, and do not include
                  any bank charges or third-party fees disclosed before purchase.
                </p>
              </>
            ),
          },
          {
            title: "Enquiries and viewings",
            body: (
              <p>
                Sending an enquiry does not reserve a vehicle. A vehicle is
                reserved only when we confirm it in writing and, where required,
                a deposit is received. Viewings are subject to availability and
                to the vehicle remaining unsold.
              </p>
            ),
          },
          {
            title: "Inspections, condition and warranties",
            body: (
              <p>
                Our inspection is a pre-sale assessment, not a guarantee that a
                used vehicle will be free of future faults. Any warranty is
                limited to the written terms provided with the vehicle. New
                vehicles are covered by the manufacturer&apos;s warranty.
                Nothing in these terms excludes rights you have under applicable
                Tanzanian consumer law.
              </p>
            ),
          },
          {
            title: "Finance and third-party services",
            body: (
              <p>
                Where we introduce you to a finance, insurance or transport
                provider, that provider acts independently. Approval, rates,
                cover and terms are their decision, and their own terms apply.
                We do not guarantee approval and do not act as a lender or
                insurer.
              </p>
            ),
          },
          {
            title: "Intellectual property",
            body: (
              <p>
                The content, photographs, wordmark and design of this website
                belong to {settings.dealershipName} or are used with permission.
                You may share links and short quotations for personal,
                non-commercial use. Republishing content or images without
                written permission is not permitted.
              </p>
            ),
          },
          {
            title: "Availability of the website",
            body: (
              <p>
                We aim to keep the site available and accurate but do not
                guarantee uninterrupted access. We may change, suspend or
                withdraw any part of it, including listings, without notice.
                External links are provided for convenience; we are not
                responsible for third-party content.
              </p>
            ),
          },
          {
            title: "Liability",
            body: (
              <p>
                To the extent permitted by law, we are not liable for indirect or
                consequential loss arising from use of this website or reliance
                on a listing before it is confirmed in a written agreement.
                Nothing in these terms limits liability that cannot lawfully be
                limited, including for fraud or death or personal injury caused
                by negligence.
              </p>
            ),
          },
          {
            title: "Governing law",
            body: (
              <p>
                These terms are governed by the laws of Tanzania. Any dispute
                arising from use of this website is subject to the jurisdiction
                of the Tanzanian courts, without prejudice to any right you have
                to resolve a consumer complaint through another lawful process.
              </p>
            ),
          },
        ]}
      />
    </>
  );
}
