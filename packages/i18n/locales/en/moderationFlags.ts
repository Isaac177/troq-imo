export const moderationFlags = {
  BANNED_WORD: 'Contains a banned word',
  CONTACT_PHONE: 'Phone number in the text',
  CONTACT_LINK: 'Link or contact handle in the text',
  DUPLICATE_SAME_OWNER: 'Duplicate of another listing by the same seller',
  DUPLICATE_OTHER_OWNER: 'Duplicate of a listing by another seller',
  DUPLICATE_IMAGE: 'Photo already used in another listing',
  DUPLICATE_VIN: 'Vehicle identification number already listed',
  DUPLICATE_IMEI: 'IMEI already listed',
  DUPLICATE_COORDINATES: 'Same location as another listing',
  PRICE_LOW: 'Price far below the usual range',
  PRICE_HIGH: 'Price far above the usual range',
  VELOCITY_CATEGORY: 'Too many posts in this category',
  VELOCITY_DAILY: 'Too many posts today',
  VELOCITY_NEW_ACCOUNT: 'New account posting at a high rate',
  VERIFICATION_REQUIRED: 'Seller verification required',
  TICKET_ABOVE_FACE_VALUE: 'Ticket price above face value',
  TICKET_FACE_VALUE_MISSING: 'Ticket face value missing',
  SELLER_STRIKES: 'Seller has active strikes',
  SELLER_LIMITED: 'Seller account is limited',
};

export type ModerationFlagsLocale = typeof moderationFlags;
