import { useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Check,
  Clock,
  FileText,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RotateCcw,
  Send,
  Shield,
  Truck,
} from 'lucide-react';
import { BRAND_CONFIG, BUSINESS_LEGAL_PLACEHOLDERS } from '../config/brand';

export type PolicyPageSlug =
  | 'contact-us'
  | 'privacy-policy'
  | 'terms'
  | 'refund-policy'
  | 'shipping-policy';

export const POLICY_PAGE_TABS: Array<{ slug: PolicyPageSlug; label: string }> = [
  { slug: 'contact-us', label: 'Contact Us' },
  { slug: 'privacy-policy', label: 'Privacy Policy' },
  { slug: 'terms', label: 'Terms & Conditions' },
  { slug: 'refund-policy', label: 'Refund & Cancellation' },
  { slug: 'shipping-policy', label: 'Shipping Policy' },
];

interface PolicyPagesProps {
  activePage: PolicyPageSlug;
  onSelectPage: (page: PolicyPageSlug) => void;
  onBackToStore: () => void;
}

function PlaceholderValue({ text }: { text: string }) {
  return <span className="font-medium text-[var(--color-cream)]">{text}</span>;
}

export function PolicyPages({ activePage, onSelectPage, onBackToStore }: PolicyPagesProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const biz = BUSINESS_LEGAL_PLACEHOLDERS;

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setFormError('Please enter your name, phone/email, and message.');
      return;
    }
    setFormError(null);
    try {
      const body = new URLSearchParams({
        'form-name': 'contact',
        name: name.trim(),
        phone: phone.trim(),
        message: `${orderRef.trim() ? `[Order: ${orderRef.trim()}] ` : ''}${message.trim()}`,
      }).toString();
      await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body,
      });
    } catch {
      // Ignore network errors outside Netlify hosting
    }
    setSubmitted(true);
  };

  const whatsappDirectUrl = `https://wa.me/${BRAND_CONFIG.whatsappPhone}?text=${encodeURIComponent(
    `Hi ${biz.brandDisplayName}, I need support.${orderRef ? ` Order Ref: ${orderRef}.` : ''} ${message}`
  )}`;

  return (
    <main className="min-h-[85vh] bg-[var(--color-bg)] pt-24 pb-20 text-[var(--color-cream)]">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Back + Page Header */}
        <div className="border-b border-[var(--color-border)] pb-5">
          <button
            type="button"
            onClick={onBackToStore}
            className="mb-3 inline-flex min-h-[38px] items-center gap-1.5 text-xs uppercase tracking-[0.18em] text-[var(--color-cream-muted)] transition-colors hover:text-[var(--color-accent-bright)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Store</span>
          </button>

          <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--color-accent-bright)]">
            Store Policies &amp; Official Support
          </p>
          <h1 className="font-display mt-1 text-4xl tracking-wide text-[var(--color-cream)] sm:text-5xl">
            {POLICY_PAGE_TABS.find((t) => t.slug === activePage)?.label.toUpperCase()}
          </h1>
          <p className="mt-2 text-xs text-[var(--color-cream-muted)]">
            Last Updated: {biz.lastUpdated} · Operated by <PlaceholderValue text={biz.legalEntityName} />
          </p>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Legal and support pages"
          className="mt-6 flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-5"
        >
          {POLICY_PAGE_TABS.map((tab) => {
            const isCurrent = tab.slug === activePage;
            return (
              <button
                key={tab.slug}
                type="button"
                onClick={() => onSelectPage(tab.slug)}
                className={`min-h-[42px] border px-3.5 py-2 text-xs font-medium uppercase tracking-[0.16em] transition-colors ${
                  isCurrent
                    ? 'border-[var(--color-accent-bright)] bg-[var(--color-accent-bright)] text-[var(--color-cream)]'
                    : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-cream-muted)] hover:border-[var(--color-cream)] hover:text-[var(--color-cream)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Page Body */}
        <div className="mt-8">
          {activePage === 'contact-us' && (
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
              {/* Business & Grievance Details */}
              <div className="space-y-4 lg:col-span-6">
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-bright)]">
                    Registered Business Details
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-cream-muted)]">
                    For order inquiries, custom cover artwork checks, returns, or grievance redressal,
                    reach out using the official business details below:
                  </p>

                  <dl className="mt-5 space-y-4 text-sm">
                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Legal Business / Trade Name
                        </dt>
                        <dd className="mt-1">
                          <PlaceholderValue text={biz.legalEntityName} /> (Brand:{' '}
                          {biz.brandDisplayName})
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div className="space-y-1.5">
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Office Addresses
                        </dt>
                        <dd className="leading-relaxed text-[var(--color-cream-muted)]">
                          <span className="text-xs uppercase tracking-wider text-[var(--color-cream)]/75">
                            Registered Office:
                          </span>{' '}
                          <PlaceholderValue text={biz.registeredAddress} />
                        </dd>
                        <dd className="leading-relaxed text-[var(--color-cream-muted)]">
                          <span className="text-xs uppercase tracking-wider text-[var(--color-cream)]/75">
                            2nd Office:
                          </span>{' '}
                          <PlaceholderValue text={biz.secondOfficeAddress} />
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Customer Care Phone / WhatsApp
                        </dt>
                        <dd className="mt-1">
                          <a
                            href={`tel:${biz.supportPhone.replace(/\s+/g, '')}`}
                            className="font-medium tabular-nums text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
                          >
                            {biz.supportPhone}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Official Support &amp; Grievance Email
                        </dt>
                        <dd className="mt-1">
                          <a
                            href={`mailto:${biz.supportEmail}`}
                            className="font-medium text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
                          >
                            {biz.supportEmail}
                          </a>
                        </dd>
                        <dd className="mt-1 text-xs text-[var(--color-cream-muted)]">
                          Grievance Officer: <PlaceholderValue text={biz.ownerOrGrievanceOfficer} />
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <Globe className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Official Website
                        </dt>
                        <dd className="mt-1">
                          <a
                            href={biz.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-medium text-[var(--color-cream)] hover:text-[var(--color-accent-bright)]"
                          >
                            {biz.websiteUrl}
                          </a>
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 border-t border-[var(--color-border)] pt-4">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-bright)]" />
                      <div>
                        <dt className="text-[11px] uppercase tracking-[0.16em] text-[var(--color-cream-muted)]">
                          Support Hours
                        </dt>
                        <dd className="mt-1">
                          <PlaceholderValue text={biz.supportHours} />
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Support Form */}
              <div className="lg:col-span-6">
                <div className="border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--color-accent-bright)]">
                    Send Us a Message
                  </p>
                  <p className="mt-2 text-xs text-[var(--color-cream-muted)]">
                    Share your order number or question and our team will respond within 24 business
                    hours.
                  </p>

                  {submitted ? (
                    <div className="mt-5 border border-[var(--color-accent-bright)]/45 bg-[#140B0C] p-5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-cream)]">
                        <Check className="h-4 w-4 text-[var(--color-accent-bright)]" />
                        <span>Support ticket received, {name}.</span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--color-cream-muted)]">
                        We will get back to you soon. You can also message us directly on WhatsApp
                        for faster assistance.
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        <a
                          href={whatsappDirectUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-2 bg-[var(--color-accent-bright)] px-4 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-cream)]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Chat on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            setSubmitted(false);
                            setName('');
                            setPhone('');
                            setOrderRef('');
                            setMessage('');
                          }}
                          className="min-h-[42px] border border-[var(--color-border-strong)] px-4 text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)] hover:text-[var(--color-cream)]"
                        >
                          Send Another
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="mt-5 space-y-4" noValidate>
                      <div>
                        <label
                          htmlFor="policy-contact-name"
                          className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                        >
                          Full Name *
                        </label>
                        <input
                          id="policy-contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your Name"
                          className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="policy-contact-phone"
                            className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                          >
                            Phone or Email *
                          </label>
                          <input
                            id="policy-contact-phone"
                            type="text"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="+91 98765 43210"
                            className="mt-1.5 h-11 w-full border border-[var(--color-border-strong)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="policy-contact-order"
                            className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream-muted)]"
                          >
                            Order # (Optional)
                          </label>
                          <input
                            id="policy-contact-order"
                            type="text"
                            value={orderRef}
                            onChange={(e) => setOrderRef(e.target.value)}
                            placeholder="LC-2026-XXXXXX"
                            className="mt-1.5 h-11 w-full border border-[var(--color-border)] bg-[#121212] px-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor="policy-contact-msg"
                          className="block text-xs uppercase tracking-[0.16em] text-[var(--color-cream)]"
                        >
                          Message *
                        </label>
                        <textarea
                          id="policy-contact-msg"
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder="How can we help with your order, size, or custom mobile cover?"
                          className="mt-1.5 w-full border border-[var(--color-border-strong)] bg-[#121212] p-3.5 text-sm text-[var(--color-cream)] placeholder:text-[var(--color-cream-muted)]/50 focus:border-[var(--color-accent-bright)] focus:outline-none"
                        />
                      </div>

                      {formError && (
                        <p className="text-xs text-[var(--color-accent-bright)]">{formError}</p>
                      )}

                      <button
                        type="submit"
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[var(--color-accent-bright)] px-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-cream)] transition-colors hover:bg-[var(--color-accent)]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>Submit Inquiry</span>
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          )}

          {activePage === 'privacy-policy' && (
            <article className="space-y-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-relaxed text-[var(--color-cream-muted)] sm:p-8">
              <div className="flex items-center gap-2.5 text-[var(--color-cream)]">
                <Shield className="h-5 w-5 text-[var(--color-accent-bright)]" />
                <h2 className="font-display text-2xl tracking-wide">PRIVACY POLICY</h2>
              </div>

              <p>
                This Privacy Policy explains how <PlaceholderValue text={biz.legalEntityName} />{' '}
                (&ldquo;{biz.brandDisplayName}&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) collects,
                uses, and protects your personal information when you visit or make a purchase from{' '}
                <PlaceholderValue text={biz.websiteUrl} />.
              </p>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  1. Information We Collect
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Order &amp; Delivery Information:</strong> Your name, 10-digit mobile
                    number, street address, city, state, and pincode required to pack and deliver
                    your order.
                  </li>
                  <li>
                    <strong>Custom Mobile Cover Uploads:</strong> When you use our Custom Cover
                    Studio, the image you upload and your crop/zoom settings are stored only to
                    manufacture and print your requested case.
                  </li>
                  <li>
                    <strong>Payment Information:</strong> Online payments (UPI, Cards, NetBanking)
                    are processed securely via <strong>Razorpay</strong>. We never store your full
                    card number, CVV, UPI PIN, or bank credentials on our servers.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  2. How We Use Your Data
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>To process, print, pack, and deliver your orders across India.</li>
                  <li>To verify online payments and prevent fraudulent transactions.</li>
                  <li>To share order confirmation, courier tracking updates, and support replies.</li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  3. Browser Storage &amp; Third-Party Sharing
                </h3>
                <p>
                  We use local browser storage (including IndexedDB and localStorage) strictly to
                  preserve your shopping bag, shipping draft, and custom cover preview while you
                  shop. We only share necessary delivery or payment details with trusted logistics
                  partners and Razorpay for order fulfillment. We never sell your personal data.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  4. Data Retention &amp; Grievance Officer
                </h3>
                <p>
                  To request correction or deletion of your order contact data, write to{' '}
                  <PlaceholderValue text={biz.supportEmail} /> or contact Grievance Officer{' '}
                  <PlaceholderValue text={biz.ownerOrGrievanceOfficer} /> at{' '}
                  <PlaceholderValue text={biz.registeredAddress} />.
                </p>
              </section>
            </article>
          )}

          {activePage === 'terms' && (
            <article className="space-y-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-relaxed text-[var(--color-cream-muted)] sm:p-8">
              <div className="flex items-center gap-2.5 text-[var(--color-cream)]">
                <FileText className="h-5 w-5 text-[var(--color-accent-bright)]" />
                <h2 className="font-display text-2xl tracking-wide">TERMS &amp; CONDITIONS</h2>
              </div>

              <p>
                By accessing or placing an order on <PlaceholderValue text={biz.websiteUrl} />,
                operated by <PlaceholderValue text={biz.legalEntityName} />, you agree to the
                following Terms &amp; Conditions.
              </p>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  1. Products, Pricing &amp; Availability
                </h3>
                <p>
                  All prices are listed in Indian Rupees (INR). Product colors may vary slightly due
                  to screen calibration and studio lighting. We reserve the right to update pricing,
                  discontinue drops, or cancel orders in case of stock errors or suspected fraud.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  2. Custom Mobile Cover Artwork Guidelines
                </h3>
                <p>
                  By uploading an image for a custom printed mobile cover, you confirm that you own
                  or have permission to use that image. You must not upload unlawful, defamatory,
                  hateful, explicit, or third-party trademarked/copyrighted material without
                  authorization. We reserve the right to cancel and refund orders violating these
                  guidelines.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  3. Orders &amp; Payments
                </h3>
                <p>
                  We accept Prepaid orders via Razorpay (UPI, Debit/Credit Cards, NetBanking) and
                  Cash on Delivery (COD) on eligible pin codes. Orders are confirmed only after
                  successful server-side price validation and payment verification (or COD
                  confirmation).
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  4. Intellectual Property &amp; Governing Law
                </h3>
                <p>
                  All brand names, graphics, product photography, and editorial copy on{' '}
                  {biz.brandDisplayName} belong to <PlaceholderValue text={biz.legalEntityName} />.
                  These terms are governed by the laws of India, with exclusive jurisdiction in the
                  courts of <PlaceholderValue text={biz.jurisdictionCity} />.
                </p>
              </section>
            </article>
          )}

          {activePage === 'refund-policy' && (
            <article className="space-y-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-relaxed text-[var(--color-cream-muted)] sm:p-8">
              <div className="flex items-center gap-2.5 text-[var(--color-cream)]">
                <RotateCcw className="h-5 w-5 text-[var(--color-accent-bright)]" />
                <h2 className="font-display text-2xl tracking-wide">
                  REFUND, RETURN &amp; CANCELLATION POLICY
                </h2>
              </div>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  1. Order Cancellation
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Standard Tees &amp; Covers:</strong> You may request cancellation within{' '}
                    <strong>12 hours</strong> of placing your order, provided it has not yet been
                    dispatched.
                  </li>
                  <li>
                    <strong>Custom Printed Mobile Covers:</strong> Because custom covers are printed
                    on demand with your uploaded photo and chosen phone model, cancellations are
                    accepted only within <strong>2 hours</strong> before printing starts.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  2. Returns, Replacements &amp; Eligibility
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    We offer a <strong>7-day replacement or refund</strong> if you receive a
                    damaged, defective, misprinted, or wrong item/size (for standard catalog tees and
                    covers).
                  </li>
                  <li>
                    Please record a clear <strong>unboxing video</strong> showing the sealed package
                    label and the issue, and share it within <strong>48 hours</strong> of delivery
                    on <PlaceholderValue text={biz.supportEmail} /> or{' '}
                    <PlaceholderValue text={biz.supportPhone} />.
                  </li>
                  <li>
                    Returned garments must be unworn, unwashed, and have original tags intact.
                    Custom-photo mobile covers are eligible for free replacement or refund only if
                    damaged in transit, defective, or incorrectly printed compared to your order.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  3. Refund Processing Timeline
                </h3>
                <p>
                  Once your return or cancellation is approved, refunds are initiated within 1–2
                  business days and credited within <strong>5–7 business days</strong> to your
                  original Razorpay payment method (UPI / Card / Bank Account). For Cash on
                  Delivery orders, refunds are issued via UPI or NEFT bank transfer within 5–7
                  business days after verification.
                </p>
              </section>
            </article>
          )}

          {activePage === 'shipping-policy' && (
            <article className="space-y-6 border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm leading-relaxed text-[var(--color-cream-muted)] sm:p-8">
              <div className="flex items-center gap-2.5 text-[var(--color-cream)]">
                <Truck className="h-5 w-5 text-[var(--color-accent-bright)]" />
                <h2 className="font-display text-2xl tracking-wide">SHIPPING &amp; DELIVERY POLICY</h2>
              </div>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  1. Order Processing &amp; Dispatch Time
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Standard Oversized T-Shirts &amp; Catalog Covers:</strong> Dispatched
                    within <strong>1–2 business days</strong> (Monday–Saturday, excluding public
                    holidays).
                  </li>
                  <li>
                    <strong>Custom Printed Mobile Covers:</strong> Printed, cured, and quality-checked
                    to order, then dispatched within <strong>2–3 business days</strong>.
                  </li>
                  <li>
                    <strong>Dispatch Location:</strong>{' '}
                    <PlaceholderValue text={biz.dispatchAddress} />.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  2. Estimated Delivery Timeline (Pan-India)
                </h3>
                <ul className="list-disc space-y-1.5 pl-5">
                  <li>
                    <strong>Metro Cities:</strong> 3–5 business days after dispatch.
                  </li>
                  <li>
                    <strong>Rest of India &amp; Remote Pin Codes:</strong> 5–7 business days after
                    dispatch.
                  </li>
                </ul>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  3. Shipping Fees
                </h3>
                <p>
                  We offer <strong>FREE Pan-India Shipping</strong> on all orders of{' '}
                  <strong>₹{BRAND_CONFIG.freeShippingThreshold.toLocaleString('en-IN')}</strong> and
                  above. Orders below ₹{BRAND_CONFIG.freeShippingThreshold.toLocaleString('en-IN')}{' '}
                  carry a flat <strong>₹79</strong> shipping fee.
                </p>
              </section>

              <section className="space-y-2">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-cream)]">
                  4. Tracking &amp; Delivery Support
                </h3>
                <p>
                  Once dispatched, courier tracking details (AWB) are updated against your order.
                  For delivery delays or address help, contact{' '}
                  <PlaceholderValue text={biz.supportEmail} /> or{' '}
                  <PlaceholderValue text={biz.supportPhone} />.
                </p>
              </section>
            </article>
          )}
        </div>
      </div>
    </main>
  );
}
