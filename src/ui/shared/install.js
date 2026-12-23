// `navigator.standalone` exists only on iPhone and iPad: false in the browser, true when opened from the Home Screen.
export const onHomeScreen = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;

// Safari erases a site's storage after 7 days without a visit, unless the site was added to the Home Screen.
export const mayBeErased = () => navigator.standalone === false;
