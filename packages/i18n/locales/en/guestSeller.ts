export const guestSeller = {
  breadcrumb: 'Sellers',
  kinds: { INDIVIDUAL: 'Individual', BUSINESS: 'Agency' },
  verified: 'Verified',
  memberSince: 'Member since',
  liveOffers: 'Active posts',
  followers: 'Followers',
  follow: 'Follow',
  following: 'Following',
  unfollow: 'Unfollow',
  followed: 'You will be notified of new posts.',
  unfollowed: 'You no longer follow this seller.',
  followFailed: 'Could not update the follow. Try again.',
  whatsappGreeting: 'Hello {{name}}, I found you on Mungini.',
  viewProfile: 'View seller profile',
  postsTitle: 'Posts by {{name}}',
  notFound: 'This seller is not available.',
};

export type GuestSellerLocale = typeof guestSeller;
