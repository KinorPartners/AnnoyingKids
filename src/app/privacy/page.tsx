import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How AnnoyingKids collects, uses and protects your data: orders, Stripe payments, cookies, analytics and your rights. We never sell your personal information.',
  alternates: { canonical: 'https://annoyingkids.com/privacy' },
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="font-bungee text-4xl text-white">
            Privacy <span className="text-neon-pink">Policy</span>
          </h1>
          <p className="font-space text-gray-500 mt-4 text-sm">
            Last updated: December 2026
          </p>
        </div>

        <div className="prose prose-invert max-w-none space-y-8">
          {[
            {
              title: 'Information We Collect',
              body: `When you place an order, we collect your name, email address, shipping address, and payment information. Payment details are handled securely by Stripe and are never stored on our servers. We also collect standard web analytics data (page views, traffic sources) via Google Analytics to improve the site. If you write to us through our contact form, we collect the first name, email address, optional order number and message you send, and use them only to reply to you. Ideas sent through the Chaos Lab include only the idea and an optional made-up nickname and age. Wall of Chaos entries are accepted only from a parent or legal guardian: our form collects their email address, the child's first name or nickname, an optional age and a caption, and the parent then emails us the photo.`,
            },
            {
              title: 'How We Use Your Information',
              body: `We use your information solely to fulfill your order, communicate about your purchase, and improve our products and website. We do not sell, rent, or trade your personal information to third parties. We may share your shipping details with our print fulfillment partner (Printify) to produce and ship your order.`,
            },
            {
              title: 'Cookies',
              body: `We use cookies to remember your cart contents and for Google Analytics. You can disable cookies in your browser settings, though this may affect cart functionality. We do not use advertising or tracking cookies beyond standard analytics.`,
            },
            {
              title: 'Data Security',
              body: `All data transmission on annoyingkids.com is encrypted via HTTPS. Payment processing is handled by Stripe, which is PCI-DSS Level 1 compliant, the highest level of payment security available.`,
            },
            {
              title: 'Your Rights',
              body: `You can request a copy of any personal data we hold about you, request deletion of your data, or opt out of any marketing emails at any time by contacting us at privacy@annoyingkids.com.`,
            },
            {
              title: 'Third-Party Services',
              body: `Our site integrates with Stripe (payments), Printify (print fulfillment), Google Analytics (site analytics), and FormSubmit (delivers messages sent through our website forms to our inbox). Each of these services has their own privacy policy governing how they use data passed to them.`,
            },
            {
              title: "Children's Privacy (COPPA)",
              body: `AnnoyingKids sells merch designed for children aged 6-16, but our website and checkout process are intended for use by parents and guardians. We do not knowingly collect personal information directly from children under the age of 13. All purchases require a valid email address and are completed by adults. If a child under 13 writes to us through our contact form anyway, we use their email address only to reply once, and then delete the message. Wall of Chaos photos must be sent by a parent or legal guardian aged 18 or older, who confirms consent when submitting. We post only the photo, the child's first name or nickname, age and caption, never a last name, school or location, and the parent's email address is never shown. A parent can have a photo removed at any time by emailing privacy@annoyingkids.com. If you believe a child under 13 has submitted personal information to us without parental consent, please contact privacy@annoyingkids.com and we will delete it promptly.`,
            },
            {
              title: 'Contact',
              body: `Questions about this policy? Email privacy@annoyingkids.com and we will respond within 2 business days.`,
            },
          ].map((section) => (
            <div key={section.title} className="bg-dark-card border border-dark-border rounded-xl p-6">
              <h2 className="font-bungee text-white text-lg mb-3">{section.title}</h2>
              <p className="font-space text-gray-400 text-sm leading-relaxed">{section.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
