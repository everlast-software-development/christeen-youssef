/**
 * For anything that takes the focus. Tabbing back up a page then stops each link
 * clear of the fixed header instead of underneath it. The header is taller below
 * lg, where the Journal's search has a row of its own.
 *
 * On the elements, not as scroll padding on the page: the sections that links jump
 * to have margins of their own, and the two would add up.
 */
export const CLEAR_OF_HEADER = 'scroll-my-38 lg:scroll-my-28';
