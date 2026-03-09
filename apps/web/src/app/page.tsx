import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-brand-600 flex items-center justify-center">
              <span className="text-sm font-bold text-white">R</span>
            </div>
            <span className="text-xl font-bold text-gray-900">Roofable</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/auth/login" className="text-sm text-gray-600 hover:text-gray-900">
              Sign in
            </Link>
            <Link
              href="/auth/register"
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
            >
              Get started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-brand-600 to-brand-800 py-24 text-white">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h1 className="text-5xl font-bold leading-tight">
            The roofing materials marketplace<br />built for contractors
          </h1>
          <p className="mt-6 text-xl text-brand-100 max-w-2xl mx-auto">
            Connect with verified suppliers, request instant quotes, and order everything
            you need — shingles to fasteners — all in one platform.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/auth/register?role=contractor"
              className="rounded-lg bg-white px-8 py-3 text-base font-semibold text-brand-700 hover:bg-brand-50 transition-colors"
            >
              I'm a Contractor
            </Link>
            <Link
              href="/auth/register?role=supplier"
              className="rounded-lg border border-white/30 bg-white/10 px-8 py-3 text-base font-semibold text-white hover:bg-white/20 transition-colors"
            >
              I'm a Supplier
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Everything you need to run your roofing business
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: '📋',
                title: 'Request Quotes Instantly',
                desc: 'Send quote requests to multiple suppliers at once. Get competitive pricing fast.',
              },
              {
                icon: '🏪',
                title: 'Verified Supplier Network',
                desc: 'Browse a curated catalog of shingles, underlayment, flashing, and more from verified suppliers.',
              },
              {
                icon: '💳',
                title: 'Secure Payments',
                desc: 'Pay safely through Roofable. Funds are held until delivery is confirmed.',
              },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-gray-200 p-8">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-600">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 py-20">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Shop by category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {['Shingles', 'Underlayment', 'Flashing', 'Fasteners', 'Gutters', 'Insulation', 'Ventilation', 'Tools'].map((cat) => (
              <div key={cat} className="rounded-xl bg-white border border-gray-200 p-6 text-center hover:border-brand-400 hover:shadow-sm transition-all cursor-pointer">
                <p className="font-semibold text-gray-900">{cat}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-2xl px-6 text-center">
          <h2 className="text-3xl font-bold text-gray-900">Ready to get started?</h2>
          <p className="mt-4 text-gray-600">Join thousands of roofing professionals on Roofable.</p>
          <Link
            href="/auth/register"
            className="mt-8 inline-block rounded-lg bg-brand-600 px-8 py-3 text-base font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Create your free account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="mx-auto max-w-7xl px-6 flex items-center justify-between text-sm text-gray-500">
          <span>© 2025 Roofable. All rights reserved.</span>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-900">Privacy</a>
            <a href="#" className="hover:text-gray-900">Terms</a>
            <a href="#" className="hover:text-gray-900">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
