import { destinations } from '../destinations/index';
import { destinationRoutes } from '../../lib/destination-routes';
import type { FeaturedMode, Sponsorship } from '../../lib/national-selection';
import { photos, type NationalPhoto } from './assets';
import { ninhBinhPhoto } from './hero';
import haLongWonder from '../../assets/national/ha-long-wonder-1536.webp?url';
import haLongWonderSmall from '../../assets/national/ha-long-wonder-720.webp?url';
import hueWonder from '../../assets/images/hue_lantern_river_dinner_1798519844226.jpg?url';
import hoiAnWonder from '../../assets/national/lantern-1536.webp?url';
import hoiAnWonderSmall from '../../assets/national/lantern-720.webp?url';
import sapaWonder from '../../assets/national/seasonal/fansipan-2-1672.webp?url';
import sapaWonderSmall from '../../assets/national/seasonal/fansipan-2-720.webp?url';
import type { Localized } from './locale';

export const identity = {
  name: 'Heritage Vietnam iMAP',
  heritage: 'https://heritagevietnamairlines.com/',
  airline: 'https://www.vietnamairlines.com/',
  advertise: 'https://advertisement.heritagevietnamairlines.com/',
  contact: 'https://heritagevietnamairlines.com/lien-he/',
};

export const nationalSettings = { featuredMode: 'auto' as FeaturedMode };

export { heroSlides } from './hero';

export interface MapDestination {
  id: string;
  name: string;
  coordinates: readonly [number, number];
  geonameId: number;
  region: Localized;
  description?: Localized;
  photo?: NationalPhoto;
}

export { hubHref } from '../../lib/destination-routes';

export const hanoiHref = destinationRoutes(destinations.hanoi.id).home;
export { featured, previewSponsorships } from './featured';

export const collage = [photos.hue, photos.river, photos.bay, photos.taste, photos.terraces, photos.lantern];

export const sponsorships: Sponsorship[] = [];

interface Story {
  title: Localized;
  description: Localized;
  photo: NationalPhoto;
  destinationId: string;
  booking?: string;
}

export const wonders: Story[] = [
  { title: ['Trong lòng núi đá', 'Among limestone peaks'], description: ['Tràng An · Ninh Bình', 'Tràng An · Ninh Bình'], photo: ninhBinhPhoto, destinationId: 'ninh-binh' },
  {
    title: ['Dấu son cố đô', 'The glow of imperial Huế'],
    description: ['Sông Hương · Huế', 'Perfume River · Huế'],
    photo: {
      src: hueWonder, small: hueWonder, width: 1376, height: 768,
      alt: ['Đèn lồng vàng phản chiếu bên sông Hương ở Huế lúc chạng vạng', 'Warm golden lanterns overlooking the Perfume River in Huế at dusk'],
    },
    destinationId: 'hue',
  },
  {
    title: ['Vịnh của những tầng sương', 'A bay in layers of mist'],
    description: ['Hạ Long · Quảng Ninh', 'Hạ Long · Quảng Ninh'],
    photo: {
      src: haLongWonder, small: haLongWonderSmall, width: 1536, height: 864,
      alt: ['Tàu trên Vịnh Hạ Long giữa những đảo đá vôi trong nắng sớm', 'Boats among Hạ Long Bay’s limestone islands in the morning light'],
    },
    destinationId: 'quang-ninh',
  },
  {
    title: ['Phố cổ bên sông Hoài', 'Lanterns by the Hoài River'],
    description: ['Hội An · Quảng Nam', 'Hội An · Quảng Nam'],
    photo: {
      src: hoiAnWonder, small: hoiAnWonderSmall, width: 1536, height: 1024,
      alt: ['Đèn lồng rực sáng dọc phố cổ Hội An lúc lên đèn', 'Glowing lanterns along the historic streets of Hội An at dusk'],
    },
    destinationId: 'da-nang',
  },
  {
    title: ['Những tầng mây phía Bắc', 'Above the northern clouds'],
    description: ['Sa Pa · Lào Cai', 'Sa Pa · Lào Cai'],
    photo: {
      src: sapaWonder, small: sapaWonderSmall, width: 1672, height: 941,
      alt: ['Biển mây và đỉnh núi xanh hùng vĩ ở Fansipan, Sa Pa', 'Sea of clouds and mountain peaks at Fansipan, Sa Pa'],
    },
    destinationId: 'lao-cai',
  },
];
