export const listingForm = {
  steps: {
    category: 'Category',
    details: 'Details',
    price: 'Price',
    photos: 'Photos',
    location: 'Location',
    contact: 'Contact',
    review: 'Review',
  },
  fields: {
    listingType: 'Listing type',
    sellerType: 'Seller type',
    title: 'Title',
    description: 'Description',
    photos: 'Photos',
    region: 'Area',
  },
  sellerTypes: {
    INDIVIDUAL: 'Individual',
    BUSINESS: 'Business',
  },
  groups: {
    other: 'Other details',
  },
  photosHint: 'Add between {{min}} and {{max}} photos.',
  next: 'Next',
  back: 'Back',
  saveDraft: 'Save draft',
  publish: 'Publish',
  draftSaved: 'Draft saved',
  draftFailed: 'The draft could not be saved. Check your connection.',
  requiredOnPublish: 'Required to publish',
  missingRequired_one: '{{count}} required field is missing.',
  missingRequired_other: '{{count}} required fields are missing.',
  schemaLoading: 'Loading the form',
  schemaError: 'The form for this category could not be loaded.',
  retry: 'Try again',
  chooseCategoryFirst: 'Choose a category to see the fields.',
  reviewTitle: 'Check your listing before publishing',
  empty: 'Not filled in',
};

export type ListingFormLocale = typeof listingForm;
