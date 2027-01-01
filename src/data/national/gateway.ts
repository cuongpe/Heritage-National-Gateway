import { itineraries, hubIds, itineraryHub } from './itineraries';
import { atlasStops } from '../destinations/atlas-stops';
import { mapSpotlightPlacements } from './map-spotlight';
import { chooseMapSpotlight } from '../../lib/national-map-selection';
import { destinationDirectory } from '../destinations/directory';
import { destinationSearchIndex } from '../destinations/search-index';
import { currentHeritageChoice } from '../destinations/hanoi/heritage';
import { hubHref } from '../../lib/destination-routes';
import { discoveryAnchor } from './map-graphic';
import { hanoiPhoto, photos, type NationalPhoto } from './assets';
import { heroSlides, ninhBinhPhoto } from './hero';
import { featured } from './featured';
import type { Localized } from './locale';
import daNangImage from '../../assets/national/gateway/da-nang.webp?url';

const daNangPhoto: NationalPhoto = {
  src: daNangImage, small: daNangImage, width: 1200, height: 900,
  alt: ['Cầu Rồng bắc qua sông Hàn ở Đà Nẵng', 'Dragon Bridge across the Han River in Đà Nẵng'],
};
const saigonPhoto = featured.find(destination => destination.id === 'ho-chi-minh')!.photo;

export const featuredHubs = {
  hanoi: {
    hubId: 'hanoi', region: 'north', title: ['Hub Hà Nội', 'Hanoi Hub'],
    description: ['Miền Bắc', 'Northern Vietnam'],
    image: hanoiPhoto, position: '50% 60%',
    featuredDestination: 'hanoi',
    destinationList: itineraries['hanoi'].slice(0, 6),
  },
  'da-nang': {
    hubId: 'da-nang', region: 'central', title: ['Hub Đà Nẵng', 'Đà Nẵng Hub'],
    description: ['Miền Trung', 'Central Vietnam'],
    image: daNangPhoto, position: '50% 52%',
    featuredDestination: 'da-nang',
    destinationList: itineraries['da-nang'].slice(0, 6),
  },
  'ho-chi-minh': {
    hubId: 'ho-chi-minh', region: 'south', title: ['Hub TP.HCM', 'Ho Chi Minh City Hub'],
    description: ['Miền Nam', 'Southern Vietnam'],
    image: saigonPhoto, position: '50% 56%',
    featuredDestination: 'ho-chi-minh',
    destinationList: itineraries['ho-chi-minh'].slice(0, 6),
  },
} as const;

export type HubId = keyof typeof featuredHubs;
const hubByRegion = { north: 'hanoi', central: 'da-nang', south: 'ho-chi-minh' } as const;

type Editorial = {
  description: Localized;
  image?: NationalPhoto;
  position?: string;
  videoUrl?: string;
};
const editorial: Partial<Record<string, Editorial>> = {
  ...Object.fromEntries(atlasStops.map(stop=>[stop.id, {description:stop.description}])),
  'sa-pa': { description: atlasStops.find(stop=>stop.id==='sa-pa')!.description, image: photos.terraces },
  'cao-bang': {description: ['Qua núi đá vôi và những con đèo miền biên viễn tới thác Bản Giốc.', 'Travel through limestone country to Bản Giốc Falls.']},
  hanoi: {
    description: ['Dạo quanh Hồ Gươm, len qua phố cổ và cảm nhận nhịp sống thong thả của Thủ đô.', 'Wander around Hoàn Kiếm Lake and through the Old Quarter to find the capital’s quieter rhythms.'],
    image: hanoiPhoto, position: '50% 54%', videoUrl: currentHeritageChoice.url,
  },
  'ninh-binh': {
    description: ['Theo dòng nước qua Tràng An, giữa vách núi đá vôi và những dấu tích của cố đô Hoa Lư.', 'Follow the waterways of Tràng An past limestone cliffs and traces of the ancient capital of Hoa Lư.'],
    image: ninhBinhPhoto,
  },
  'quang-ninh': {
    description: ['Từ những đảo đá trên vịnh Hạ Long đến con đường hành hương lên Yên Tử.', 'From the limestone islands of Hạ Long Bay to the pilgrimage trails of Yên Tử.'],
    image: photos.bay,
  },
  'dien-bien': {
    description: ['Đi giữa thung lũng Mường Thanh và ghé những di tích kể lại lịch sử Điện Biên Phủ.', 'Cross the Mường Thanh valley and visit sites that tell the story of Điện Biên Phủ.'],
    image: photos.dienbien,
  },
  'hai-phong': {
    image: {alt:['Hải Phòng','Hai Phong'],src:'/haiphong/assets/cinema.jpg',small:'/haiphong/assets/cinema.jpg',width:1672,height:941}, position: '56% 50%',
    description: ['Bắt đầu ở phố cảng với một chuyến food tour, rồi theo đường biển ra Cát Bà.', 'Start with a food tour in the port city, then head out to Cát Bà.'],
  },
  'lao-cai': {
    description: ['Qua những thửa ruộng bậc thang Sa Pa, ngắm mây từ dãy Hoàng Liên Sơn.', 'Follow the terraces of Sa Pa and watch the clouds roll across the Hoàng Liên Sơn range.'],
    image: photos.terraces,
  },
  'da-nang': {
    description: ['Từ đôi bờ sông Hàn, ghé biển Mỹ Khê và theo những lối mòn ở bán đảo Sơn Trà.', 'From the banks of the Han River, head to Mỹ Khê Beach and the trails of the Sơn Trà peninsula.'],
    image: daNangPhoto, position: '50% 46%',
  },
  hue: {
    description: ['Qua những cổng son của Đại Nội và dừng chân bên dòng sông Hương.', 'Pass through the vermilion gates of the Imperial City and pause by the Perfume River.'],
    image: photos.hue, position: '50% 53%',
  },
  'hoi-an': {
    description: ['Dọc sông Hoài, những mái ngói cũ lên đèn khi phố cổ bước vào buổi tối.', 'Along the Hoài River, old tiled roofs glow as the ancient town slips into evening.'],
    image: photos.lantern,
  },
  'quang-ngai': { description: ['Từ bờ biển Sa Huỳnh ra đảo Lý Sơn, nơi vách đá núi lửa gặp biển xanh.', 'Travel from the Sa Huỳnh coast to Lý Sơn Island, where volcanic cliffs meet blue water.'] },
  'quy-nhon': { description: ['Ghé các tháp Chăm và đi theo đường bờ biển đến Eo Gió.', 'Visit the Cham towers and follow the coast to Eo Gió.'] },
  'khanh-hoa': { description: ['Một ngày bên vịnh Nha Trang, từ tháp Bà Ponagar đến những đảo ngoài khơi.', 'Spend a day around Nha Trang Bay, from the Po Nagar towers to the offshore islands.'] },
  'ho-chi-minh': {
    description: ['Theo dòng sông Sài Gòn qua những khu phố lâu đời, quán nhỏ và những góc nhìn mới về thành phố.', 'Follow the Saigon River past historic neighborhoods, neighborhood cafés and fresh views of the city.'],
    image: heroSlides[0].photo, position: '50% 58%',
  },
  'tay-ninh': { description: ['Lên núi Bà Đen và ghé Tòa Thánh Tây Ninh để tìm hiểu về đạo Cao Đài.', 'Head up Bà Đen Mountain and visit the Tây Ninh Holy See to learn about Cao Đài.'] },
  'an-giang': { description: ['Qua những cánh đồng vùng Bảy Núi, ngồi thuyền vào rừng tràm Trà Sư.', 'Cross the fields of the Seven Mountains and take a boat into the Trà Sư cajeput forest.'] },
  'can-tho': { description: ['Thức dậy cùng chợ nổi Cái Răng và theo những nhánh sông qua miệt vườn.', 'Rise with the Cái Răng floating market and follow the waterways into the orchards.'] },
  'phu-quoc': { description: ['Khám phá làng chài Hàm Ninh, rừng trên đảo và những bãi biển phía nam.', 'Explore Hàm Ninh fishing village, the island forest and the beaches of the south.'] },
  'vung-tau': { description: ['Dạo dọc Bãi Sau và ngắm thành phố biển từ ngọn hải đăng.', 'Walk along Back Beach and look out over the coast from the lighthouse.'] },
};

export const gatewayDestinations = [
  ...destinationDirectory,
  ...destinationSearchIndex.filter(item => item.type !== 'destination' && hubIds.some(h => itineraries[h].includes(item.id))).map(item => ({
    id: item.id,
    name: item.nameVi,
    region: destinationDirectory.find(province => province.id === item.provinceId)!.region,
    coordinates: item.coordinates,
  })),
].map(item => {
  const destinationUrl = hubHref(item.id);
  return {
    destinationId: item.id,
    title: item.id === 'ho-chi-minh' ? 'TP. Hồ Chí Minh' : item.name,
    hubId: itineraryHub(item.id, hubByRegion[item.region]),
    provinceId: 'code' in item ? item.id : destinationSearchIndex.find(e=>e.id===item.id)!.provinceId,
    label: item.id === 'quang-ninh' ? 'Hạ Long · Quảng Ninh' : item.id === 'ho-chi-minh' ? 'TP.HCM' : item.name,
    province: 'code' in item,
    status: destinationUrl ? 'live' : 'coming-soon',
    destinationUrl,
    coordinates: item.coordinates,
    ...editorial[item.id],
  } as const;
});

export const gatewayDestinationById = new Map(gatewayDestinations.map(item => [item.destinationId, item]));

export function hubSpotlight(hubId: HubId, now = new Date()) {
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
  const candidates = gatewayDestinations.filter(item => item.hubId === hubId)
    .map(item=>({ ...item, id:item.destinationId, photo:item.image }));
  return chooseMapSpotlight(candidates, mapSpotlightPlacements, date, [featuredHubs[hubId].featuredDestination])!;
}

// Small offsets separate close points at atlas scale while the leader touches the real anchor.
const atlasOffsets: Readonly<Record<string, [number, number]>> = {
  hanoi: [-13, -12], 'hai-phong': [6, 12], 'quang-ninh': [16, -10],
  hue: [-12, -14], 'da-nang': [19, -3], 'hoi-an': [6, 18],
  'ho-chi-minh': [6, -12], 'tay-ninh': [-12, -10], 'can-tho': [9, 17], 'an-giang': [-15, 0], 'vung-tau': [17, 14],
};
export const atlasBounds = { x: 158, y: 40, width: 472, height: 652 };
export function gatewayMarker(id: string, coordinates: readonly [number, number]) {
  const anchor = discoveryAnchor(coordinates);
  const [x, y] = atlasOffsets[id] ?? [0, 0];
  return { anchor, x: anchor.x + x, y: anchor.y + y };
}
