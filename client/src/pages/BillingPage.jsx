import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Alert } from '../components/common/Alert.jsx';
import { LoadingScreen } from '../components/common/LoadingScreen.jsx';
import { PayNowButton } from '../components/payments/PayNowButton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/api.js';
import {
  fetchPaymentHistory,
  fetchPlans,
} from '../services/paymentService.js';

function formatInr(paise = 0) {
  return `₹${(paise / 100).toLocaleString('en-IN')}`;
}

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const STATUS_BADGE = {
  captured: 'bg-status-completed-bg text-status-completed-text',
  created: 'bg-priority-low-bg text-priority-low-text',
  failed: 'bg-priority-critical-bg text-priority-critical-text',
  refunded: 'bg-priority-high-bg text-priority-high-text',
};

const PLAN_FEATURES = {
  starter: [
    'Up to 3 owned projects',
    'Up to 5 members per project',
    'Tasks, bugs, Kanban & comments',
  ],
  pro: [
    'Unlimited projects & tasks',
    'Up to 25 members per project',
    'Paid dashboard activity insights',
  ],
  enterprise: [
    'Unlimited projects & tasks',
    'Unlimited members per project',
    'Full dashboard insights & priority support',
  ],
};

export function BillingPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialCycle =
    searchParams.get('cycle') === 'yearly' ? 'yearly' : 'monthly';

  const [billingCycle, setBillingCycle] = useState(initialCycle);
  const [plans, setPlans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const loadBilling = useCallback(async () => {
    setError('');
    try {
      const [planItems, paymentItems] = await Promise.all([
        fetchPlans(),
        fetchPaymentHistory(),
      ]);
      setPlans(planItems);
      setPayments(paymentItems);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to load billing data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBilling();
  }, [loadBilling]);

  if (loading) {
    return <LoadingScreen message="Loading billing & plans..." />;
  }

  const currentPlanId = user?.plan || 'starter';

  return (
    <div className="max-w-6xl mx-auto flex flex-col gap-6">
      <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-light-primary">
            Current Workspace Plan
          </p>
          <h2 className="mt-1 text-2xl font-bold text-light-on-surface capitalize">
            {currentPlanId === 'pro' ? 'Pro Team' : currentPlanId}
          </h2>
          <p className="mt-1 text-xs text-light-on-surface-variant">
            {currentPlanId === 'starter'
              ? 'Free tier · Up to 3 projects and 5 members per project.'
              : `Active ${user?.billingCycle || 'one-time'} pass · Expires ${formatDate(user?.planExpiresAt)}`}
          </p>
        </div>

        <div className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface-container-low p-1">
          <button
            type="button"
            onClick={() => setBillingCycle('monthly')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              billingCycle === 'monthly'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Monthly (30 days)
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle('yearly')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              billingCycle === 'yearly'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Yearly (365 days · Save 20%)
          </button>
        </div>
      </section>

      <Alert type="error" message={error} />
      <Alert type="success" message={successMessage} />

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {plans.map((plan) => {
          const isCurrent = currentPlanId === plan.id;
          const isPro = plan.id === 'pro';
          const pricePaise = plan.prices?.[billingCycle] ?? 0;
          const durationLabel =
            plan.id === 'starter'
              ? 'Free forever'
              : billingCycle === 'yearly'
                ? '/ 365 days · flat workspace'
                : '/ 30 days · flat workspace';

          return (
            <article
              key={plan.id}
              className={`bg-light-surface-container-lowest rounded-2xl p-6 flex flex-col justify-between gap-6 ${
                isPro
                  ? 'border-2 border-light-primary shadow-md'
                  : 'border border-light-outline-variant'
              }`}
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-light-on-surface">
                    {plan.name}
                  </h3>
                  {isCurrent && (
                    <span className="px-2.5 py-0.5 rounded-full bg-status-completed-bg text-status-completed-text text-xs font-semibold">
                      Current
                    </span>
                  )}
                  {!isCurrent && isPro && (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-secondary-container text-light-on-secondary-container text-xs font-semibold">
                      Popular
                    </span>
                  )}
                </div>

                <div>
                  <span
                    className={`text-3xl font-bold tabular-nums ${
                      isPro ? 'text-light-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {formatInr(pricePaise)}
                  </span>
                  <span className="ml-1.5 text-xs text-light-on-surface-variant">
                    {durationLabel}
                  </span>
                </div>

                <ul className="flex flex-col gap-2 pt-3 border-t border-light-outline-variant">
                  {(PLAN_FEATURES[plan.id] || []).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-xs text-light-on-surface"
                    >
                      <span className="text-light-primary font-bold">✓</span>
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {plan.id === 'starter' ? (
                <div className="w-full py-2.5 text-center rounded-full border border-light-outline-variant text-xs font-medium text-light-on-surface-variant">
                  {isCurrent ? 'Active Default Plan' : 'Included Free'}
                </div>
              ) : (
                <PayNowButton
                  planId={plan.id}
                  planName={plan.name}
                  billingCycle={billingCycle}
                  label={
                    isCurrent
                      ? `Extend ${plan.name}`
                      : `Upgrade to ${plan.name}`
                  }
                  className={
                    isPro
                      ? 'w-full bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      : 'w-full border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                  }
                  onError={(msg) => setError(msg)}
                  onSuccess={(verified) => {
                    setSuccessMessage(verified.message || 'Plan activated.');
                    loadBilling();
                  }}
                />
              )}
            </article>
          );
        })}
      </section>

      <section className="rounded-2xl border border-light-outline-variant bg-light-surface-container-lowest p-6">
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-semibold text-light-on-surface">
              Payment History
            </h3>
            <p className="text-xs text-light-on-surface-variant">
              One-time Razorpay Test Mode transactions for your workspace.
            </p>
          </div>
          <span className="text-xs font-medium text-light-on-surface-variant tabular-nums">
            {payments.length} {payments.length === 1 ? 'record' : 'records'}
          </span>
        </div>

        {payments.length === 0 ? (
          <div className="py-8 text-center text-sm text-light-on-surface-variant border border-dashed border-light-outline-variant rounded-xl">
            No transactions yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-y border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant text-xs">
                  <th className="py-2.5 px-3 font-medium">Date</th>
                  <th className="py-2.5 px-3 font-medium">Plan</th>
                  <th className="py-2.5 px-3 font-medium">Amount</th>
                  <th className="py-2.5 px-3 font-medium">Order / Payment ID</th>
                  <th className="py-2.5 px-3 font-medium">Status</th>
                  <th className="py-2.5 px-3 font-medium text-right">Valid Until</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant text-xs">
                {payments.map((item) => (
                  <tr key={item.id} className="hover:bg-light-surface-container-low/50">
                    <td className="py-3 px-3 tabular-nums text-light-on-surface-variant">
                      {formatDate(item.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-medium text-light-on-surface capitalize">
                      {item.plan === 'pro' ? 'Pro Team' : item.plan} ({item.billingCycle})
                    </td>
                    <td className="py-3 px-3 font-semibold tabular-nums text-light-on-surface">
                      {formatInr(item.amountPaise)}
                    </td>
                    <td className="py-3 px-3 font-mono text-light-on-surface-variant">
                      <div>{item.razorpayOrderId}</div>
                      {item.razorpayPaymentId && (
                        <div className="text-[11px] opacity-80">
                          {item.razorpayPaymentId}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-semibold capitalize ${
                          STATUS_BADGE[item.status] || STATUS_BADGE.created
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-light-on-surface-variant">
                      {formatDate(item.planExpiresAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
