import ninhBinh from '../../assets/national/hero/ninh-binh-1920.webp?url';
import ninhBinhSmall from '../../assets/national/hero/ninh-binh-720.webp?url';
import heroHanoi from '../../assets/images/hero_hanoi_1798522024066.jpg?url';
import heroHalong from '../../assets/images/hero_halong_1798522026982.jpg?url';
import heroDanang from '../../assets/images/hero_danang_1798522026886.jpg?url';
import heroHcmc from '../../assets/images/hero_hcmc_1798522026239.jpg?url';
import heroNhatrang from '../../assets/images/hero_nhatrang_1798522026474.jpg?url';
import heroPhuquoc from '../../assets/images/hero_phuquoc_1798522028512.jpg?url';
import type { NationalPhoto } from './assets';
import type { Localized } from './locale';

export const ninhBinhPhoto: NationalPhoto = {
  src: ninhBinh, small: ninhBinhSmall, width: 1920, height: 1278,
  alt: ['Thuyền nhỏ dưới vách núi đá trong ánh sáng dịu ở Ninh Bình', 'Small boats beneath limestone cliffs in soft light in Ninh Bình'],
};

interface HeroSlide {
  photo: NationalPhoto;
  caption: Localized;
  foodTour?: {
    href: string;
    download: string;
    ios: string;
    android: string;
    button: { x: number; y: number; width: number; height: number };
  };
}

export const heroSlides: HeroSlide[] = [
  {
    photo: {
      src: heroHanoi, small: heroHanoi, width: 1376, height: 768,
      alt: ['Hồ Hoàn Kiếm và Tháp Rùa Hà Nội trong sương sớm mùa thu', 'Hoan Kiem Lake and Turtle Tower in Hanoi at golden autumn sunrise'],
    },
    caption: ['Hà Nội · Sắc thu bên hồ', 'Hanoi · Autumn by the lake'],
  },
  {
    photo: {
      src: heroHalong, small: heroHalong, width: 1376, height: 768,
      alt: ['Vịnh Hạ Long lúc bình minh vàng giữa những đảo đá vôi', 'Hạ Long Bay at golden dawn among misty limestone islands'],
    },
    caption: ['Hạ Long · Vịnh kỳ quan', 'Hạ Long · Bay of wonders'],
  },
  {
    photo: {
      src: heroDanang, small: heroDanang, width: 1376, height: 768,
      alt: ['Cầu Rồng Đà Nẵng và sông Hàn lung linh lúc hoàng hôn xanh', 'Dragon Bridge and the Han River in Da Nang at blue hour dusk'],
    },
    caption: ['Đà Nẵng · Nhịp cầu bên sông Hàn', 'Da Nang · Lights along the Han River'],
  },
  {
    photo: {
      src: heroHcmc, small: heroHcmc, width: 1376, height: 768,
      alt: ['Sông Sài Gòn, cầu Ba Son và đường chân trời TP. Hồ Chí Minh lúc chiều tà', 'Saigon River, Ba Son Bridge, and Ho Chi Minh City skyline at twilight'],
    },
    caption: ['TP. Hồ Chí Minh · Hoàng hôn sông Sài Gòn', 'Ho Chi Minh City · Saigon River twilight'],
  },
  {
    photo: {
      src: heroNhatrang, small: heroNhatrang, width: 1376, height: 768,
      alt: ['Vịnh biển Nha Trang xanh trong với bãi cát cong dưới nắng sớm', 'Turquoise crescent bay and golden shoreline of Nha Trang in morning light'],
    },
    caption: ['Nha Trang · Biển xanh nắng sớm', 'Nha Trang · Morning by the turquoise bay'],
  },
  {
    photo: {
      src: heroPhuquoc, small: heroPhuquoc, width: 1376, height: 768,
      alt: ['Hoàng hôn yên bình trên bãi biển Phú Quốc với hàng dừa nghiêng', 'Golden sunset over a tranquil palm-lined beach in Phu Quoc'],
    },
    caption: ['Phú Quốc · Hoàng hôn đảo ngọc', 'Phu Quoc · Sunset over the pearl island'],
  },
];
