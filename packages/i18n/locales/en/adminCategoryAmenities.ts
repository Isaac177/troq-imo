export const adminCategoryAmenities = {
  title: 'Amenities offered',
  subtitle: 'Choose which amenities owners can pick when posting in this category. Subcategories use the same list unless they set their own.',
  mode: {
    own: 'Only the amenities ticked below are offered.',
    inherited: 'Nothing is ticked here, so this category uses the {{count}} amenities of its parent category.',
    all: 'Nothing is ticked here, so every active amenity is offered.',
  },
  selectedCount_one: '{{count}} chosen',
  selectedCount_other: '{{count}} chosen',
  selectGroup: 'Select the whole group',
  clear: 'Clear all',
  save: 'Save',
  saved: 'Amenities saved',
  loading: 'Loading amenities',
  errors: {
    generic: 'Something went wrong. Try again.',
    FORBIDDEN: 'You do not have permission to do this.',
    PERMISSION_MISSING: 'You do not have permission to do this.',
    CATEGORY_NOT_FOUND: 'This category no longer exists.',
    CATEGORY_AMENITY_UNKNOWN: 'One of the chosen amenities is not available any more. Reload and try again.',
  },
};

export type AdminCategoryAmenitiesLocale = typeof adminCategoryAmenities;
