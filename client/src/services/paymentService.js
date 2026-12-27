import api from './api.js';

export async function fetchPlans() {
  const { data } = await api.get('/payments/plans');
  return data.plans;
}

export async function createPaymentOrder(payload) {
  const { data } = await api.post('/payments/orders', payload);
  return data;
}

export async function verifyPayment(payload) {
  const { data } = await api.post('/payments/verify', payload);
  return data;
}

export async function fetchPaymentHistory() {
  const { data } = await api.get('/payments/history');
  return data.payments;
}

const RAZORPAY_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let scriptPromise = null;

/**
 * Load the official Razorpay Checkout script once.
 */
export function loadRazorpayScript() {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = RAZORPAY_SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => {
      scriptPromise = null;
      resolve(false);
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}
