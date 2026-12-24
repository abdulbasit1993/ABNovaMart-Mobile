import { useCallback, useRef, useState } from 'react';
import { PaymentSheetError, useStripe } from '@stripe/stripe-react-native';

export type CheckoutPaymentResult =
  | { status: 'success' }
  | { status: 'canceled' }
  | { status: 'failed'; message: string };

const FALLBACK_ERROR = 'Payment could not be completed. Please try again.';

export const useCheckoutPayment = () => {
  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [paymentInProgress, setPaymentInProgress] = useState(false);
  const inFlight = useRef(false);

  const pay = useCallback(
    async (clientSecret: string): Promise<CheckoutPaymentResult> => {
      if (inFlight.current) {
        return {
          status: 'failed',
          message: 'A payment is already in progress.',
        };
      }

      inFlight.current = true;
      setPaymentInProgress(true);

      try {
        const { error: initError } = await initPaymentSheet({
          merchantDisplayName: 'ABNovaMart',
          paymentIntentClientSecret: clientSecret,
          allowsDelayedPaymentMethods: false,
        });

        if (initError) {
          return {
            status: 'failed',
            message:
              initError.localizedMessage ?? initError.message ?? FALLBACK_ERROR,
          };
        }

        const { error: presentError } = await presentPaymentSheet();

        if (!presentError) {
          return { status: 'success' };
        }

        if (presentError.code === PaymentSheetError.Canceled) {
          return { status: 'canceled' };
        }

        return {
          status: 'failed',
          message:
            presentError.localizedMessage ??
            presentError.message ??
            FALLBACK_ERROR,
        };
      } catch (error) {
        return {
          status: 'failed',
          message:
            error instanceof Error && error.message
              ? error.message
              : FALLBACK_ERROR,
        };
      } finally {
        inFlight.current = false;
        setPaymentInProgress(false);
      }
    },
    [initPaymentSheet, presentPaymentSheet],
  );

  return { pay, paymentInProgress };
};
