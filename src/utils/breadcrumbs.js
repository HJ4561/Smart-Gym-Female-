// Import the router helper that compares an address with a route pattern.
import { matchPath } from 'react-router-dom';
// Import the description of the areas.
import { breadcrumbAreas } from '../data/breadcrumbs';

// Build the items of the trail for one address of an area: the area itself, the page that leads to the current one when there is such a page, and the current page.
// Every item except the last one carries the address it links to; an address without a known page gives an empty trail.
export function buildBreadcrumbs(area, pathname) {
  // Read the description of the area.
  const { rootLabel, rootTo, pages } = breadcrumbAreas[area];
  // Find the page whose address pattern matches the current address.
  const current = pages.find((page) => matchPath({ path: page.to, end: true }, pathname));
  if (!current) return [];

  // Start with the area and add the page that leads to the current one, then the current page itself, which is not a link.
  const items = [{ label: rootLabel, to: rootTo }];
  const parent = current.parent && pages.find((page) => page.to === current.parent);
  if (parent) items.push({ label: parent.label, to: parent.to });
  items.push({ label: current.label });
  return items;
}
