import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import { getApiErrorMessage } from '../../services/api.js';
import {
  createPaymentOrder,
  loadRazorpayScript,
  verifyPayment,
} from '../../services/paymentService.js';

export function PayNowButton({
  planId,
  planName,
  billingCycle,
  label = 'Pay Now',
  className = '',
  onSuccess,
  onError,
  disabled = false,
}) {
  const { user, checkAuth } = useAuth();
  const toast = useToast();
  const [processing, setProcessing] = useState(false);

  async function handleCheckout() {
    setProcessing(true);
    if (onError) onError('');

    try {
      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Unable to load Razorpay Checkout. Check your connection.');
      }

      const orderData = await createPaymentOrder({ planId, billingCycle });

      await new Promise((resolve, reject) => {
        const options = {
          key: orderData.keyId,
          amount: orderData.order.amount,
          currency: orderData.order.currency,
          name: 'DevDesk',
          description: `${planName} — ${billingCycle === 'yearly' ? 'Yearly (365 days)' : 'Monthly (30 days)'} flat workspace pass`,
          order_id: orderData.order.id,
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
          },
          theme: {
            color: '#004AC6',
          },
          handler: async (response) => {
            try {
              const verified = await verifyPayment(response);
              await checkAuth();
              toast.success(
                verified.message || `${planName} activated for your workspace.`
              );
              if (onSuccess) onSuccess(verified);
              resolve();
            } catch (verifyError) {
              reject(verifyError);
            }
          },
          modal: {
            ondismiss: () => {
              reject(new Error('Checkout cancelled before completion.'));
            },
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.on('payment.failed', (failure) => {
          const reason =
            failure?.error?.description || 'Payment failed. Please try again.';
          reject(new Error(reason));
        });
        razorpay.open();
      });
    } catch (error) {
      const message = getApiErrorMessage(error, 'Payment could not be completed.');
      if (onError) onError(message);
      toast.error(message);
    } finally {
      setProcessing(false);
    }
  }

  return (
    <button
      type="button"
      disabled={disabled || processing}
      onClick={handleCheckout}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
    >
      {processing && (
        <span
          aria-hidden="true"
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      <span>{processing ? 'Processing...' : label}</span>
    </button>
  );
}
