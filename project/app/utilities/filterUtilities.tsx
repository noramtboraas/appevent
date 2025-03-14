import { Event } from "../types/event";

export const locations = [
  "Trondheim",
  "Oslo",
  "Bergen",
  "Stavanger",
  "Fredrikstad",
  "Tromsø",
  "Other",
];

export const types = [
  "Conference",
  "Workshop",
  "Concert",
  "Club Party",
  "Comedy",
  "Other",
];

/**
 * Filters events by location.
 * @param events  - List of events
 * @param selectedLocations - Set of selected locations
 * @returns A filtered list of events
 */
export const filterEventsByLocation = (
  events: Event[],
  selectedLocations: Set<string>
): Event[] => {
  if (selectedLocations.size === 0) {
    return events;
  }
  return events.filter((event) => selectedLocations.has(event.location));
};


/**
 * Counts the number of events per location.
 * @param events - List of events
 * @returns A map with locations as keys and event counts as values
 */
export const countEventsByLocation = (events: Event[]): Record<string, number> => {
  return events.reduce((acc, event) => {
    acc[event.location] = (acc[event.location] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};

/**
 * Filters events by type.
 * @param events  - List of events
 * @param selectedTypes- Set of selected types
 * @returns A filtered list of events
 */
export const filterEventsByType = (
  events: Event[],
  selectedTypes: Set<string>
): Event[] => {
  if (selectedTypes.size === 0) {
    return events;
  }
  return events.filter((event) => selectedTypes.has(event.type));
};

/**
 * Counts the number of events per type.
 * @param events - List of events
 * @returns A map with types as keys and event counts as values
 */
export const countEventsByType= (events: Event[]): Record<string, number> => {
  return events.reduce((acc, event) => {
    acc[event.type] = (acc[event.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
};


