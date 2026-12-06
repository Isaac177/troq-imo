export const guestSeo = {
  siteTitle: 'Mungini | Find, rent and buy in your city',
  siteDescription: 'Mungini is the marketplace to find, rent and buy property, vehicles and more in Goma and Kinshasa. Browse verified listings and contact sellers directly.',
  titleTemplate: '%s | Mungini',
  keywords: 'Mungini, classifieds, property for rent, property for sale, houses, apartments, vehicles, Goma, Kinshasa, DR Congo',
  cities: {
    GOMA: 'Goma',
    KIN: 'Kinshasa',
  },
  home: {
    title: 'Mungini | Listings in {{city}}',
    description: 'Browse the latest listings in {{city}}: property to rent or buy, vehicles and more, posted by local sellers on Mungini.',
  },
  posts: {
    title: 'All listings in {{city}}',
    description: 'Search every listing published in {{city}} on Mungini: filter by category, price and neighbourhood.',
  },
  category: {
    title: '{{name}} in {{city}}',
    description: 'Browse {{name}} listings in {{city}} on Mungini. Compare prices, photos and neighbourhoods, then contact the seller.',
  },
  post: {
    fallbackDescription: '{{title}} in {{city}}. See photos, price and details on Mungini.',
    priceFrom: 'Price: {{price}}',
  },
  seller: {
    title: '{{name}}, seller on Mungini',
    description: 'See the {{count}} live listings of {{name}} in {{city}} on Mungini.',
  },
  stay: {
    title: '{{name}}',
    description: 'Book {{name}} in {{city}} on Mungini.',
  },
  pages: {
    account: 'My account',
    favorites: 'My favourites',
    messages: 'Messages',
    notifications: 'Notifications',
    post: 'Post a listing',
    trips: 'My trips',
    login: 'Sign in',
    register: 'Create an account',
    stays: 'Stay',
    privacy: 'Privacy policy',
    terms: 'Terms of use',
    privacyDescription: 'How Mungini collects, uses and protects your personal data.',
    termsDescription: 'The terms that apply when you use Mungini to browse, post or contact sellers.',
  },
  banner: {
    title: 'Open Mungini in the app',
    description: 'Faster browsing, messages and alerts.',
    open: 'Open',
    dismiss: 'Not now',
    install: 'Get the app',
  },
  organization: {
    description: 'Marketplace for property, vehicles and more in Goma and Kinshasa.',
  },
};

export type GuestSeoLocale = typeof guestSeo;
