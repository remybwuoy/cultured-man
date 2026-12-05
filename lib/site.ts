/**
 * Small site-wide constants. Kept apart from the looks data and the search engine so the header
 * and footer (on every page) don't pull either into the shared bundle.
 */

/** Business details used across the site. */
export const contact = {
  email: "info.theculturedman@gmail.com",
  phoneDisplay: "+233 53 307 8542",
  phoneHref: "tel:+233533078542",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=The+Cultured+Man",
}

/** Shown in the search overlay and on the search page before anything is typed. */
export const popularSearches = ["Wedding", "Tuxedo", "Navy", "Office", "Camel", "Red carpet"]
