export interface DestinationRoutes {
  readonly home: string;
  readonly map: string;
}

// Keep the Food Tour on the public National origin for guests. Other hubs are independent.
export const hubs = {
  hanoi: 'https://heritage-imap-ha-noi.minhtudo.chatgpt.site/hanoi/',
  'ninh-binh': 'https://heritage-imap-ninh-binh.minhtudo.chatgpt.site/',
  'hai-phong': '/haiphong/',
} as const;

export function hubHref(id: string): string | undefined {
  return Object.hasOwn(hubs, id) ? hubs[id as keyof typeof hubs] : undefined;
}

export function destinationRoutes(destinationId: string): DestinationRoutes {
  const home = hubHref(destinationId) ?? `/${destinationId}/`;
  return { home, map: destinationId === 'hai-phong' ? home + '#food-map' : home + (destinationId === 'ninh-binh' ? 'imap/' : 'map/') };
}
