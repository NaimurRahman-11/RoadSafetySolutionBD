import { Link } from 'react-router-dom';
import { SEOHead } from '../components/layout/SEOHead';

export function LegalPage({ type }: { type: 'privacy' | 'terms' }) {
  const isPrivacy = type === 'privacy';
  const title = isPrivacy ? 'Privacy Policy' : 'Terms & Conditions';

  return (
    <>
      <SEOHead title={`${title} | Road Safety Solutions`} />
      <div className="bg-slate-50 py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 bg-white rounded-3xl border border-slate-200 p-8 sm:p-10 shadow-sm space-y-5">
          <h1 className="text-3xl font-extrabold text-asphalt-900">{title}</h1>
          <p className="text-xs text-slate-500">Last updated: December 2026</p>
          {isPrivacy ? (
            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <p>
                Road Safety Solutions respects your privacy. Any name, phone number, email address,
                or project details submitted through our contact or estimate form are used solely to
                respond to your road marking or traffic safety inquiry.
              </p>
              <p>
                We do not sell, rent, or trade your personal contact information to third parties.
                In production, anonymous analytics (Google Analytics 4) may be used to understand
                traffic and improve website usability.
              </p>
            </div>
          ) : (
            <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
              <p>
                Project photos, technical descriptions, and equipment visuals displayed on this
                website represent completed work and operational capabilities of Road Safety
                Solutions Bangladesh.
              </p>
              <p>
                All quotations and BOQ estimates provided through this site are subject to final
                on-site inspection, surface condition verification, and agreed project timelines.
              </p>
            </div>
          )}
          <div className="pt-4">
            <Link to="/" className="text-sm font-semibold text-brand-600 hover:underline">
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
