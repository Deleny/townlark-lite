export const en = {
  'tab.home': 'Home', 'tab.explore': 'Explore', 'tab.saved': 'Saved', 'tab.more': 'More',
  'home.search': 'Search places', 'home.featured': 'Featured', 'home.categories': 'Browse', 'home.top': 'Best rated',
  'home.seeAll': 'See all', 'home.openNow': 'Open right now',
  'explore.title': 'Explore', 'explore.all': 'All', 'explore.open': 'Open now', 'explore.near': 'Near me',
  'explore.rated': 'Best rated', 'explore.az': 'A to Z', 'explore.newest': 'Newest', 'explore.clear': 'Clear search',
  'explore.none': 'Nothing matches', 'explore.noneHelp': 'Try another word, or clear the filters.', 'explore.reset': 'Clear filters',
  'explore.results.one': '{n} place', 'explore.results.other': '{n} places',
  'location.off': 'Location is off for this app. Turn it on in your phone settings to sort by distance.',
  'location.failed': 'Your location could not be found. Try again outside or near a window.',
  'saved.title': 'Saved', 'saved.none': 'No saved places yet', 'saved.noneHelp': 'Tap the heart on a place to keep it here. Saved places also open without internet.', 'saved.explore': 'Explore places',
  'place.save': 'Save', 'place.unsave': 'Remove from saved', 'place.call': 'Call', 'place.directions': 'Directions', 'place.website': 'Website',
  'place.email': 'Email', 'place.share': 'Share', 'place.about': 'About', 'place.hours': 'Opening hours', 'place.address': 'Address',
  'place.today': 'Today', 'place.closed': 'Closed', 'place.allDay': 'Open 24 hours', 'place.featured': 'Featured',
  'place.reviews': 'Reviews', 'place.noReviews': 'No reviews yet',
  'place.gone': 'This place is not listed any more',
  'place.price': 'Price level {n} of 4', 'place.photo': 'Photo {n} of {total}', 'place.noHours': 'Hours not listed',
  'status.open': 'Open', 'status.until': 'Open until {time}', 'status.closed': 'Closed',
  'status.opensToday': 'Closed, opens {time}', 'status.opensDay': 'Closed, opens {day} {time}',
  'rating.summary.one': '{rating} from {n} review', 'rating.summary.other': '{rating} from {n} reviews', 'rating.stars': '{n} of 5 stars', 'rating.new': 'New',
  'more.title': 'More', 'more.contact': 'Contact us', 'more.appearance': 'Appearance',
  'more.language': 'Language', 'more.auto': 'Automatic', 'more.light': 'Light', 'more.dark': 'Dark', 'more.glassHelp': 'A see-through tab bar. Press and slide along it to change tabs.', 'more.version': 'Version {version}',
  'state.offline': 'No connection. Showing what was saved last time.', 'state.failed': 'This could not load', 'state.failedHelp': 'Check your connection and try again.',
  'state.retry': 'Try again', 'state.loading': 'Loading', 'state.back': 'Back',
  'day.mon': 'Monday', 'day.tue': 'Tuesday', 'day.wed': 'Wednesday', 'day.thu': 'Thursday', 'day.fri': 'Friday', 'day.sat': 'Saturday', 'day.sun': 'Sunday',
} as const;

export type StringKey = keyof typeof en;
export type Strings = Record<StringKey, string>;
