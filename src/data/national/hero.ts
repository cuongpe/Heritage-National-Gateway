import ninhBinh from '../../assets/national/hero/ninh-binh-1920.webp?url';
import ninhBinhSmall from '../../assets/national/hero/ninh-binh-720.webp?url';
import type { NationalPhoto } from './assets';

export const ninhBinhPhoto: NationalPhoto = {
  src: ninhBinh, small: ninhBinhSmall, width: 1920, height: 1278,
  alt: ['Thuyền nhỏ dưới vách núi đá trong ánh sáng dịu ở Ninh Bình', 'Small boats beneath limestone cliffs in soft light in Ninh Bình'],
};

function slide(src:string, vi:string,en:string,width=2400,height=1600){
 const photo: NationalPhoto={src,small:src,width,height,alt:[vi,en]};
 return {photo};
}
export const heroSlides=[
 slide('/journey/landmark.webp','Landmark 81 giữa tầng mây','Landmark 81 above the clouds',2046,877),
 slide('/journey/notre-dame.webp','Nhà thờ Đức Bà Sài Gòn','Saigon Notre-Dame Cathedral',2048,878),
 slide('/journey/golf.webp','Cú đánh golf trong nắng sớm','Golf in the morning light',2048,877),
 slide('/journey/da-lat.webp','Thung lũng Vàng, Đà Lạt','Golden Valley, Da Lat',1920,1440),
 slide('/journey/can-tho.webp','Chợ nổi Cần Thơ','Can Tho floating market',2400,1800),
];
