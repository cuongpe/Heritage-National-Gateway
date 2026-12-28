export const CONFIG = Object.freeze({
  ios: 'https://apps.apple.com/vn/app/id6651835939',
  android: 'https://play.google.com/store/apps/details?id=vn.vnpt.digo.vncitizens.tphaiphong',
  foodMap: 'https://haiphongfoodmap.shopeefood.vn/map',
  videoUrl: '', // Replace with client-supplied, approved MP4 or URL.
  qrAvailable: true
});
export const DISHES = [
  {id:'banh-da-cua', name:'Bánh đa cua', note:'Món ăn đánh thức thành phố', x:34,y:40, district:'Khu vực trung tâm', description:'Bánh đa đỏ, nước cua và rau xanh.'},
  {id:'nem-cua-be',name:'Nem cua bể',note:'Giòn rụm, đậm vị biển',x:60,y:47,district:'Khu vực Ngô Quyền',description:'Nem vuông giòn, nhân cua và rau.'},
  {id:'banh-mi-cay',name:'Bánh mì cay',note:'Nhỏ xinh, đậm cá tính',x:45,y:61,district:'Khu vực Lê Chân',description:'Bánh mì que với pa tê và tương ớt.'},
  {id:'bun-ca-cay',name:'Bún cá cay',note:'Hương vị đầy cá tính',x:28,y:70,district:'Khu vực Lê Chân',description:'Cá chiên, bún và nước dùng chua cay.'},
  {id:'dua-dam',name:'Dừa dầm',note:'Ngọt mát ngày hè',x:70,y:64,district:'Khu vực Ngô Quyền',description:'Dừa, thạch và cốt dừa mát lạnh.'}
];
export const ARTICLES = {
  tour:{title:'24 giờ Food Tour đất Cảng.',img:'port-market',kicker:'HÀNH TRÌNH',intro:'Một ngày ở Hải Phòng có thể được kể bằng những món ăn.',sections:[['Buổi sáng · Bánh đa cua','Bắt đầu với một bát bánh đa cua nóng hổi, hương vị làm nên ký ức đất Cảng.'],['Buổi trưa · Nem cua bể','Tìm một đĩa nem vuông giòn, thưởng thức từng lớp hương vị với rau và nước chấm.'],['Buổi chiều · Bánh mì cay và dừa dầm','Đi dạo phố, ăn một chiếc bánh mì cay, rồi khép lại bằng chút dừa dầm mát lạnh.']]},
  local:{title:'Ăn như dân Hải Phòng.',img:'banh-da-cua',kicker:'GÓC DÂN LOCAL',intro:'Hãy bắt đầu từ những món ăn gần gũi và dành thời gian cảm nhận nhịp sống của thành phố.',sections:[['Hỏi một người địa phương','Tìm hiểu món được yêu thích trong khu phố bạn đang ghé.'],['Nếm từng chút một','Gọi phần vừa đủ, chia sẻ với bạn đồng hành để thử nhiều hương vị khác nhau.']]},
  snack:{title:'Những món ăn vặt gây thương nhớ.',img:'banh-mi-cay',kicker:'ĂN VẶT',intro:'Những món nhỏ, những hương vị lớn: câu chuyện của chiếc bánh mì cay và ly dừa dầm.',sections:[['Bánh mì cay','Chiếc bánh giòn nhỏ với pa tê và tương ớt riêng của đất Cảng.'],['Dừa dầm','Một chút mát dịu, béo thơm dành cho buổi chiều.']]}
};
