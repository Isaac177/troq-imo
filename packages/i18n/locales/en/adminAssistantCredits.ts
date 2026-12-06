export const adminAssistantCredits = {
  title: 'Assistant credit purchases',
  subtitle: 'Mobile money payments are confirmed automatically and add credits to a business as soon as they settle.',
  status: 'Status',
  allStatuses: 'All statuses',
  search: 'Search business, number or reference',
  owner: 'Business',
  provider: 'Provider',
  phone: 'Number',
  credits: 'Credits',
  amount: 'Amount',
  reference: 'Payment reference',
  requestedOn: 'Requested on',
  decidedOn: 'Settled on',
  reason: 'Reason',
  close: 'Close',
  empty: 'No purchase found.',
  loading: 'Loading...',
  error: 'Something went wrong. Try again.',
  providers: { MPESA: 'M-Pesa', ORANGE: 'Orange Money', AIRTEL: 'Airtel Money' },
  statuses: { PENDING: 'Waiting for payment', COMPLETED: 'Credits added', FAILED: 'Failed', CANCELLED: 'Cancelled' },
  reasons: {
    declined: 'Declined on the phone',
    provider_error: 'The payment could not be started',
    amount_mismatch: 'Amount did not match, check with the provider',
  },
  errors: {
    AGENT_PURCHASE_NOT_FOUND: 'This purchase could not be found.',
    AGENT_PACK_NOT_FOUND: 'This pack does not exist.',
  },
};

export type AdminAssistantCreditsLocale = typeof adminAssistantCredits;
