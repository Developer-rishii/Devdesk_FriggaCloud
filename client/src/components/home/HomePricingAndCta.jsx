import { useState } from 'react';
import { Link } from 'react-router-dom';
import mobileTriage from '../../assets/mobile-triage.png';
import { useAuth } from '../../hooks/useAuth.js';

export function HomePricingAndCta() {
  const [billing, setBilling] = useState('monthly');
  const { isAuthenticated } = useAuth();
  const dashboardPath = isAuthenticated ? '/dashboard' : '/register';
  const tasksPath = isAuthenticated ? '/tasks' : '/login';

  const plans = [
    {
      name: 'Starter',
      monthly: '₹0',
      annual: '₹0',
      period: '/ month',
      features: [
        'Up to 5 team members',
        '3 active repositories',
        'Kanban & task list views',
      ],
      cta: 'Start Free',
      featured: false,
    },
    {
      name: 'Pro Team',
      monthly: '₹999',
      annual: '₹799',
      period: '/ seat / mo',
      badge: 'Most Popular',
      features: [
        'Unlimited projects & tasks',
        'GitHub PR & commit sync',
        'Sprint Gantt & velocity charts',
      ],
      cta: 'Start 14-Day Trial',
      featured: true,
    },
    {
      name: 'Enterprise',
      monthly: '₹2,499',
      annual: '₹1,999',
      period: '/ seat / mo',
      features: [
        'SAML SSO & audit logs',
        'Custom SLA & triage rules',
        'Dedicated onboarding engineer',
      ],
      cta: 'Contact Sales',
      featured: false,
    },
  ];

  return (
    <>
      <section
        id="pricing"
        className="py-16 px-6 bg-light-surface-container-lowest border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto flex flex-col items-center gap-8">
          <div className="text-center flex flex-col items-center gap-2">
            <span className="text-xs font-medium text-light-primary">Pricing</span>
            <h2 className="text-2xl font-semibold text-light-on-surface">
              Flexible plans for every engineering squad
            </h2>
            <div className="inline-flex items-center gap-1 bg-light-surface-container-low border border-light-outline-variant rounded-full p-1 mt-2">
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  billing === 'monthly'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                  billing === 'annual'
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                Annual (Save 20%)
              </button>
            </div>
          </div>

          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {plans.map((plan) => (
              <article
                key={plan.name}
                className={`bg-light-surface-container-lowest rounded-2xl p-6 flex flex-col justify-between gap-6 h-full ${
                  plan.featured
                    ? 'border-2 border-light-primary shadow-xl'
                    : 'border border-light-outline-variant'
                }`}
              >
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-light-on-surface">
                      {plan.name}
                    </h3>
                    {plan.badge && (
                      <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span
                      className={`text-4xl font-bold tabular-nums ${
                        plan.featured ? 'text-light-primary' : 'text-light-on-surface'
                      }`}
                    >
                      {billing === 'monthly' ? plan.monthly : plan.annual}
                    </span>
                    <span className="text-xs text-light-on-surface-variant">
                      {plan.period}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2 text-xs text-light-on-surface">
                        <span className="text-light-primary font-bold">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link
                  to={dashboardPath}
                  className={`w-full inline-flex items-center justify-center px-4 py-2.5 rounded-full text-sm font-medium transition-all ${
                    plan.featured
                      ? 'tactile-cobalt bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {plan.cta}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 px-6 bg-dot-grid">
        <div className="max-w-7xl mx-auto bg-light-surface-container-lowest border border-light-outline-variant rounded-2xl p-8 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col items-start gap-4">
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-medium">
              Ready in 60 Seconds
            </span>
            <h2 className="text-3xl md:text-4xl font-bold text-light-on-surface text-balance">
              Take the First Step Towards Effortless Sprints.
            </h2>
            <p className="text-sm text-light-on-surface-variant max-w-prose">
              Jump into the live DevDesk dashboard, explore your project roadmaps, or triage
              tasks on the Kanban board.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={dashboardPath}
                className="tactile-cobalt inline-flex items-center justify-center gap-2 px-7 py-3 rounded-full bg-light-primary text-light-on-primary text-sm font-medium transition-all"
              >
                <span>Launch DevDesk</span>
                <span aria-hidden="true">→</span>
              </Link>
              <Link
                to={tasksPath}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full border border-light-outline-variant text-light-on-surface text-sm font-medium hover:bg-light-surface-container-low transition-colors"
              >
                <span>View Tasks List</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center">
            <img
              src={mobileTriage}
              alt="Hand holding smartphone displaying DevDesk task interface"
              className="w-64 h-80 object-cover rounded-2xl border border-light-outline-variant shadow-lg"
            />
            <div className="hidden sm:flex absolute -left-2 bottom-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl px-3.5 py-2.5 shadow-lg items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-status-completed" aria-hidden="true" />
              <span className="text-xs font-medium text-light-on-surface">
                4.9 / 5 Team Rating
              </span>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-light-outline-variant bg-light-surface-container-lowest py-6 px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <svg width="22" height="22" viewBox="0 0 28 28" fill="none" aria-hidden="true">
              <rect width="28" height="28" rx="8" fill="#004AC6" />
              <path
                d="M8.5 9.5H14.5C17.2614 9.5 19.5 11.7386 19.5 14.5C19.5 17.2614 17.2614 19.5 14.5 19.5H8.5V9.5Z"
                stroke="white"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="13.5" cy="14.5" r="2" fill="white" />
            </svg>
            <span className="text-sm font-medium text-light-on-surface">DevDesk</span>
            <span className="text-xs text-light-on-surface-variant">
              · Built for small software teams
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-light-on-surface-variant">
            <Link to="/dashboard" className="hover:text-light-on-surface">Dashboard</Link>
            <Link to="/projects" className="hover:text-light-on-surface">Projects</Link>
            <Link to="/tasks" className="hover:text-light-on-surface">Tasks</Link>
            <Link to="/kanban" className="hover:text-light-on-surface">Kanban Board</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
