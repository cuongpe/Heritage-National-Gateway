// Ordered editorial suggestions. Changing a hub does not change provincial codes or routes.
export const itineraries = {
  hanoi: [
    'hanoi',
    'ninh-binh',
    'quang-ninh',
    'hai-phong',
    'sa-pa',
    'ha-giang',
    'dien-bien',
    'moc-chau',
    'cao-bang',
    'cat-ba',
  ],
  'da-nang': ['da-nang', 'hue', 'hoi-an', 'my-son', 'phong-nha', 'ly-son', 'quy-nhon', 'nha-trang'],
  'ho-chi-minh': ['ho-chi-minh', 'vung-tau', 'da-lat', 'mui-ne', 'tay-ninh', 'can-tho', 'chau-doc', 'phu-quoc'],
} satisfies Record<string, string[]>;
export type HubId = keyof typeof itineraries;
export const hubIds = Object.keys(itineraries) as HubId[];
export function itineraryHub(id: string, fallback: HubId) {
  return hubIds.find((key) => itineraries[key].includes(id)) ?? fallback;
}
