export interface DestinationRoutes {
  readonly home: string;
  readonly map: string;
}

// Only list hubs whose independent pages are built here.
export const hubs = {
  hanoi: '/hanoi/',
  'hai-phong': '/haiphong/',
} as const;

export function hubHref(id: string): string | undefined {
  return Object.hasOwn(hubs, id) ? hubs[id as keyof typeof hubs] : undefined;
}

export function destinationRoutes(destinationId: string): DestinationRoutes {
  if (destinationId === 'ninh-binh') return {home: '/#destination-ninh-binh', map: '/#destination-ninh-binh'};
  const home = hubHref(destinationId) ?? `/${destinationId}/`;
  return { home, map: destinationId === 'hai-phong' ? home + '#food-map' : home + 'map/' };
}
