export const PLAN_CATALOG = {
  starter: {
    id: 'starter',
    name: 'Starter',
    currency: 'INR',
    prices: {
      monthly: 0,
      yearly: 0,
    },
    durationDays: {
      monthly: null,
      yearly: null,
    },
    entitlements: {
      maxProjects: 3,
      maxMembersPerProject: 5,
      insightsEnabled: false,
    },
  },
  pro: {
    id: 'pro',
    name: 'Pro Team',
    currency: 'INR',
    prices: {
      monthly: 99900,
      yearly: 958800,
    },
    durationDays: {
      monthly: 30,
      yearly: 365,
    },
    entitlements: {
      maxProjects: null,
      maxMembersPerProject: 25,
      insightsEnabled: true,
    },
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    currency: 'INR',
    prices: {
      monthly: 249900,
      yearly: 2398800,
    },
    durationDays: {
      monthly: 30,
      yearly: 365,
    },
    entitlements: {
      maxProjects: null,
      maxMembersPerProject: null,
      insightsEnabled: true,
    },
  },
};

export const PAID_PLAN_IDS = ['pro', 'enterprise'];
export const BILLING_CYCLES = ['monthly', 'yearly'];

/**
 * Resolve a user's currently active plan, falling back to `starter` if unset or expired.
 */
export function getEffectivePlanId(user, now = new Date()) {
  const rawPlan = user?.plan || 'starter';
  if (rawPlan === 'starter' || !PLAN_CATALOG[rawPlan]) {
    return 'starter';
  }
  if (!user?.planExpiresAt || new Date(user.planExpiresAt) <= now) {
    return 'starter';
  }
  return rawPlan;
}

/**
 * Return the full plan definition and entitlements for a user's active plan.
 */
export function getEffectivePlan(user, now = new Date()) {
  return PLAN_CATALOG[getEffectivePlanId(user, now)];
}

/**
 * Return the public serializable plan catalog for client display.
 */
export function getPublicPlanCatalog() {
  return Object.values(PLAN_CATALOG).map((plan) => ({
    id: plan.id,
    name: plan.name,
    currency: plan.currency,
    prices: plan.prices,
    durationDays: plan.durationDays,
    entitlements: plan.entitlements,
  }));
}
