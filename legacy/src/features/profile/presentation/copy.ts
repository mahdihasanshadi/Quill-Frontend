export const profileCopy = {
  heading: 'Your profile',
  fields: {
    displayName: { label: 'Display name', placeholder: 'Your Name' },
    bio: { label: 'Bio', placeholder: 'A line or two about you (optional)' },
    avatar: { label: 'Avatar', changeCta: 'Change avatar', uploading: 'Uploading…' },
  },
  save: 'Save changes',
  saving: 'Saving…',
  saved: 'Profile saved.',
  loadFailed: 'Could not load your profile. Try reloading the page.',
  errors: {
    displayNameRequired: 'Display name is required.',
    bioTooLong: 'Bio must be at most 280 characters.',
    avatarWrongType: 'Avatar must be a JPEG, PNG, WebP or GIF image.',
    avatarTooLarge: 'Avatar must be at most 5 MB.',
    uploadFailed: 'The image upload did not complete. Your other changes were not affected.',
    unknown: 'Something went wrong. Please try again.',
  },
} as const;
