import type { PrivilegeGroup } from './financial-partner';
import type { Localized } from './locale';

export const covers = {
  flight: {
    src: '/images/national-partner/home/airport-lounge.webp', width: 1200, height: 630,
    alt: ['Một hành khách uống cà phê bên cửa kính phòng chờ sân bay.', 'A traveller sipping coffee beside an airport lounge window.'],
  },
  dining: {
    src: '/images/national-partner/home/meals-to-remember.webp', width: 1120, height: 630,
    alt: ['Các món ăn Việt Nam trong bát đĩa gốm trên mặt bàn đá xanh.', 'Vietnamese dishes in ceramic bowls and plates on a green marble table.'],
  },
  stays: {
    src: '/images/national-partner/home/furama-resort.webp', width: 1345, height: 988,
    alt: ['Du khách ngồi bên hồ bơi nhìn ra biển ở Đà Nẵng.', 'A guest looking out to sea from a pool in Da Nang.'],
  },
  cashless: {
    src: '/images/national-partner/home/pvconnect.webp', width: 1672, height: 941,
    alt: ['PVConnect giữa những hình ảnh Hà Nội và Sài Gòn. Một chạm, đi vạn dặm muôn nơi!', 'PVConnect framed by Hanoi and Saigon landmarks. One tap to travel far and wide!'],
  },
} as const satisfies Record<PrivilegeGroup, { src: string; width: number; height: number; alt: Localized }>;

interface PrivilegeWindow {
  id: PrivilegeGroup;
  kicker: string;
  title: Localized;
  intro: Localized;
  benefit: Localized;
}

export const stories: PrivilegeWindow[] = [
  {
    id: 'flight',
    kicker: 'Before you fly',
    title: ['Kỳ nghỉ bắt đầu trước cả chuyến bay.', 'The holiday begins before takeoff.'],
    intro: ['Khám phá những đặc quyền sân bay dành cho hành trình của bạn.', 'Discover airport privileges for your journey.'],
    benefit: ['PVcomBank Premier Lounge · Đà Nẵng', 'PVcomBank Premier Lounge · Da Nang'],
  },
  {
    id: 'dining',
    kicker: 'Dine & discover',
    title: ['Những bữa ăn gây thương nhớ.', 'Meals That Stay with You.'],
    intro: ['Những cuộc hẹn ẩm thực trở nên đáng nhớ hơn.', 'Make every meal together a little more memorable.'],
    benefit: ['Khám phá ưu đãi tại nhà hàng đối tác.', 'Explore offers at partner restaurants.'],
  },
  {
    id: 'stays',
    kicker: 'Stay beautifully',
    title: ['Những kỳ nghỉ xứng đáng.', 'Stays worth slowing down for.'],
    intro: ['Tận hưởng những khoảng thời gian dành riêng cho bản thân.', 'Take a little time just for yourself.'],
    benefit: ['Đặc quyền khách sạn và resort.', 'Hotel and resort privileges.'],
  },
  {
    id: 'cashless',
    kicker: 'Travel cashless',
    title: ['Một chạm, rộng đường khám phá.', 'One tap opens up the journey.'],
    intro: ['Tận hưởng hành trình với trải nghiệm thanh toán thuận tiện.', 'Pay with ease as you travel.'],
    benefit: [`Thanh toán cùng PVConnect.`, `Pay with PVConnect.`],
  },
];

interface Chapter {
  lead?: Localized;
  scene?: Localized;
  paragraph: Localized;
  caption: Localized;
  quote?: Localized;
  turn?: Localized;
  bridge: Localized;
}

type ChapterOffer = {
  product: string;
  cta: Localized;
  tip: Localized;
  action: 'premier'|'wow'|'qr';
}

export const chapters: Record<PrivilegeGroup, Chapter & (ChapterOffer | { action: 'stays' })> = {
  flight: {
    lead: ['Cô đến sân bay Đà Nẵng sớm hơn thường lệ một tiếng. Đủ để gọi cà phê, tìm một chỗ bên cửa kính và mở cuốn sách vẫn nằm trong túi từ hôm đi.', 'She reaches Da Nang airport an hour earlier than usual. Enough time for coffee, a window seat and the book she has carried unopened since the day she left.'],
    scene: ['Trang sách gấp ở góc', 'The dog-eared page'],
    paragraph: ['Ngoài sân đỗ, một chiếc máy bay vừa quay mũi. Nắng chạy dọc theo cánh bạc rồi hắt lên trang giấy. Cô đọc được ba dòng, lại ngẩng đầu lên. Cà phê còn nóng. Lần đầu tiên sau cả tuần, cô chẳng thấy cần phải xem giờ.', 'A plane turns on the apron. Sunlight runs down a silver wing and spills across the paper. Three lines in, she looks up again. The coffee is still hot. For the first time all week, she feels no urge to check the time.'],
    caption: ['Sông Hàn, Đà Nẵng', 'Han River, Da Nang'],
    quote: ['Cô muốn giữ lại một chút Đà Nẵng trước khi bay.', 'She wants a little more of Da Nang before she flies.'],
    turn: ['Một khoảng lặng ở cửa D3', 'A quiet interlude at D3'],
    bridge: ['Ở tầng hai nhà ga quốc nội, PVcomBank Premier Lounge nhìn ra một nhịp khác của sân bay. Nếu đã là hội viên Ngân hàng Ưu tiên PVcomBank Premier, hãy kiểm tra số lượt phòng chờ trước chuyến đi. Khi đặt vé cho lần tới, dành thêm vài phút xem chính sách riêng dành cho hội viên Bông Sen Vàng.', 'At D3 on the second floor of the domestic terminal, PVcomBank Premier Lounge offers a quieter airport rhythm. PVcomBank Premier priority banking members can check their lounge allowance before departure. When booking the next trip, look up the separate Lotusmiles offer.'],
    product: 'PVcomBank Premier Lounge',
    cta: ['Khám phá đặc quyền PVcomBank Premier','Discover PVcomBank Premier privileges'],
    tip: ['Quyền vào phòng chờ và số người đi cùng phụ thuộc hạng hội viên hoặc voucher hợp lệ. Có thẻ tín dụng PVcomBank Premier chưa đồng nghĩa với một lượt vào miễn phí.', 'Access and guest allowances depend on membership tier or a valid voucher. A PVcomBank Premier credit card alone does not guarantee a free visit.'],
    action:'premier'
  },
  dining: {
    lead: ['Cả nhóm hẹn nhau ở Sài Gòn sau ba năm. Lúc chiếc bánh xèo đầu tiên chạm bàn, câu chào quen thuộc nhất vẫn là “Để tao cuốn cho”.', 'Three years have passed since the friends last met in Saigon. The first bánh xèo lands on the table and someone offers the most familiar greeting of all. “Let me roll one for you.”'],
    scene: ['Mỗi người một cách cuốn', 'A roll of one’s own'],
    paragraph: ['Người lót lá cải trước, người nhất quyết phải có thêm rau thơm. Một góc bánh vỡ giòn trên đĩa. Câu chuyện nhảy từ những buổi trốn học đi ăn quà sang chuyện đứa con đầu lòng vừa biết gọi mẹ. Khi họ nhớ ra phải chụp một tấm hình, trên bàn chỉ còn mấy cọng rau.', 'One starts with mustard greens, another insists on extra herbs. A crisp edge shatters. Talk skips from childhood snacks to a baby’s first word. By the time anyone thinks of a photograph, only a few stems are left.'],
    caption: ['Mâm cơm Việt · Ảnh minh họa', 'A Vietnamese table · Editorial image'],
    quote: ['Có những món ngon vì ta được ăn cùng nhau.', 'Some things taste best when shared.'],
    turn: ['Bữa tối dành cho mẹ', 'Dinner with her mother'],
    bridge: ['Tối mai là sinh nhật mẹ. Cô muốn một chiếc bàn tròn, đủ gần để ông bà nghe lũ trẻ kể chuyện. Trước khi gọi đặt bàn, cô mở mục Ẩm thực trong Ưu đãi WOW của PVcomBank, tìm đúng địa chỉ và xem nhà hàng áp dụng ưu đãi nào vào ngày mai.', 'Tomorrow is her mother’s birthday. She wants a round table so the grandparents can hear the children’s stories. Before booking, she checks the dining section of PVcomBank WOW for the exact branch and date.'],
    product: 'WOW · Dining',
    cta: ['Khám phá đặc quyền ẩm thực WOW','Explore WOW dining privileges'],
    tip: ['Khi đặt bàn, hỏi trước về loại thẻ, món áp dụng và cách nhận ưu đãi. Danh mục WOW do PVcomBank công bố độc lập với Heritage Selection.', 'Check the eligible card, dishes and redemption steps when booking. PVcomBank’s WOW directory is independent of Heritage Selection.'],
    action:'wow'
  },
  stays: {
    lead: [
      'Chiếc xe đón khách của resort lăn bánh qua cổng vào lúc chiều muộn, và người tài xế, một người đàn ông đã có tuổi, giọng nhỏ nhẹ như thể sợ làm phiền biển, nói với chúng tôi rằng nước hôm nay rất êm. Ở những nơi như thế này, thời tiết là món hàng duy nhất mà không ai dám bảo đảm, nên người ta bảo đảm nó bằng giọng nói.',
      'The resort shuttle rolled through the gates late in the afternoon, and the driver, an older man who spoke softly, as if afraid of disturbing the sea, told us the water was very calm that day. In places like this, the weather is the one commodity nobody dares guarantee, so they guarantee it with their tone of voice.',
    ],
    paragraph: [
      'Resort được dựng trên một dải cát, giờ đây nó thuộc về những hàng dừa được tỉa tót đến mức hoàn hảo. Mỗi sáng, một nhân viên mặc đồng phục trắng đi dọc bãi biển, dùng chiếc cào gỗ vẽ lên cát những đường song song, như người ta chải tóc cho một đứa trẻ trước buổi chụp ảnh. Đến trưa, những đường ấy đã bị dấu chân khách xóa sạch, và sáng hôm sau, chúng lại được vẽ lại. Tôi bắt đầu nghĩ rằng đó là công việc tận tụy nhất mà tôi từng thấy: một lao động hằng ngày với mục đích duy nhất là để người ta có thể giẫm lên nó.\n\nBữa sáng được dọn ở một mái hiên nhìn ra biển. Có một quý ông người Âu, da đỏ ửng như tôm luộc, đọc một cuốn tiểu thuyết dày cộp mà ông không bao giờ lật sang trang mới. Có một cặp vợ chồng trẻ chụp bát phở của mình từ ba góc độ trước khi ăn. Còn tôi, tôi uống cà phê và nhìn một đứa bé đang xây lâu đài, rồi nhìn con sóng đến, đủ chậm rãi, đủ lịch thiệp, để lấy đi nó.',
      'The resort was built on a strip of sand that now belongs to a stand of impeccably groomed coconut palms. Every morning, a member of staff in a white uniform walks the length of the beach, drawing parallel lines in the sand with a wooden rake, the way you’d comb a child’s hair before a photograph. By noon, the guests’ footprints have obliterated the lines. The next morning, they’re drawn all over again. I began to think it was the most devoted work I’d ever witnessed, a daily labour undertaken for the sole purpose of being trodden on.\n\nBreakfast was served on a veranda overlooking the sea. There was a European gentleman, pink as a boiled prawn, reading a very thick novel in which he never turned a page. There was a young couple who photographed their phở from three angles before eating it. As for me, I drank my coffee and watched a child building a castle, then watched a wave come in, slowly enough, politely enough, to take it away.',
    ],
    caption: ['Cầu Rồng bắc qua sông Hàn, Đà Nẵng', 'Dragon Bridge over the Han River, Da Nang'],
    bridge: [
      'Người ta thường nói rằng đi nghỉ là để quên công việc, nhưng tôi ngờ rằng sự thật khiêm tốn hơn: ta đi để được làm một việc khác đến mức công việc cũ không còn nhận ra mình. Ở đây, nhiệm vụ lớn nhất trong ngày là quyết định xem nên bơi trước hay ăn trưa trước, và tôi nhận ra mình cân nhắc điều đó với sự nghiêm túc mà trước kia chỉ dành cho các cuộc họp ngân sách.\n\nKhi mặt trời hạ thấp, biển chuyển sang một màu không có tên, thứ màu mà các hãng sơn hẳn sẽ gọi là "xám ngọc trai" hoặc "bạc hoàng hôn" và bán với giá cao gấp đôi. Người tài xế đã đúng: nước thực sự rất êm. Những người cuối cùng còn ở lại trên bãi đứng im, quay mặt về phía tây, như một đám đông chờ một nhân vật quan trọng bước ra từ cánh gà. Mặt trời, vốn đã quen với sự chờ đợi ấy, không vội.\n\nĐêm cuối, tôi đi bộ ra bờ nước. Dấu chân của cả ngày đã bị thủy triều xóa đi, và bãi cát lại phẳng phiu, trinh nguyên, sẵn sàng cho người cầm cào gỗ vào sáng mai. Tôi đứng đó một lúc, tự hỏi liệu đây có phải là điều chúng tôi thật sự mua khi trả tiền cho một kỳ nghỉ: không phải biển, không phải nắng, mà là ảo giác rằng mọi thứ có thể được vẽ lại từ đầu, và rằng có ai đó, ở một nơi nào đó, đã dậy sớm để lo việc ấy cho mình.',
      'People often say we go on holiday to forget about work. I suspect the truth is a little more modest. We go away to do something so different that our old job no longer recognises us. Here, the great business of the day was deciding whether to swim first or have lunch first, and I found myself weighing the matter with a gravity I’d once reserved for budget meetings.\n\nAs the sun sank lower, the sea turned a colour that had no name, the sort of colour a paint company would call “Pearl Grey” or “Sunset Silver” and sell for twice the price. The driver had been right. The water really was very calm. The last few people on the beach stood still, facing west, like a crowd waiting for someone important to emerge from the wings. The sun, accustomed to being waited for, was in no hurry.\n\nOn the last night, I walked down to the water’s edge. The tide had erased the day’s footprints, and the sand was smooth again, pristine, ready for the person with the wooden rake in the morning. I stood there for a while, wondering if what we really bought when we paid for a holiday was neither the sea nor the sunshine, but the illusion that everything could be drawn afresh, and that somebody, somewhere, had got up early to see to it for us.',
    ],
    action: 'stays',
  },
  cashless: {
    paragraph: [
      'Chuyến đi bắt đầu ở Hà Nội, trong cái lạnh ẩm của một sáng tháng Mười Hai, khi tôi đứng trước một gánh bún riêu ở góc phố Hàng Bài và theo phản xạ cũ thò tay vào túi tìm mấy tờ hai chục nghìn. Cô bán hàng chỉ khẽ về phía tấm mã QR dán bằng băng dính trên thành quang gánh, bên cạnh lọ ớt sa tế. Điện thoại tôi kêu một tiếng "ting" nhỏ, thứ âm thanh mà về sau tôi nghe ở khắp nơi đến mức nó thành nhạc nền của cả chuyến đi, và bát bún được trao qua tay như thể chẳng có gì xảy ra. Tôi nhớ mình đã đứng đó lâu hơn cần thiết, hơi ngượng, như người đến dự tiệc mà mặc nhầm quy ước.\n\nXuống miền Trung, tôi bắt đầu nhận ra rằng tiền mặt không biến mất theo cách một thứ gì đó bị đánh cắp, mà theo cách một người khách lặng lẽ rời bữa tiệc mà không ai kịp chào. Ở Hội An, người đàn bà bán bánh mì bên đường Trần Phú, tay còn dính mỡ hành, dùng ngón út chạm vào màn hình để xác nhận khoản chuyển của tôi. Ở Huế, một ông xích lô tóc bạc, người mà tôi tưởng sẽ là pháo đài cuối cùng của những tờ giấy bạc, mở điện thoại ra khoe mã QR như khoe tấm huân chương, rồi nói giá tiền bằng giọng của người đã chấp nhận thế giới mới mà không thấy cần phải bàn thêm. Tôi để ý rằng những tờ tiền polymer, thứ từng đi qua hàng triệu bàn tay trong chợ, giờ nằm yên trong ví tôi như những chiếc vé của một chuyến tàu không còn chạy. Có một sự thanh lịch kỳ lạ trong cái cách nền kinh tế vỉa hè, vốn sống bằng sự mặc cả và tiền lẻ, chuyển sang một thứ ngôn ngữ vô hình mà không đánh rơi chút nhịp điệu nào của nó.',
      'The trip began in Hanoi, in the damp cold of a December morning, when I stood at a bún riêu stall on a corner of Hàng Bài Street and, out of habit, reached into my pocket for a few twenty-thousand-đồng notes. The vendor made a small gesture towards a QR code taped to the side of one of the baskets she carried on a shoulder pole, next to a jar of chilli paste. My phone gave a little “ting”, a sound I would hear so often and in so many places that it became the soundtrack to the trip, and the bowl of noodles changed hands as if nothing had happened. I remember standing there longer than necessary, a little embarrassed, like a guest who’d got the dress code wrong.\n\nBy the time I reached central Vietnam, I was beginning to see that cash was disappearing less in the manner of something stolen than of a guest slipping quietly out of a party before anyone could say goodbye. In Hội An, the woman selling bánh mì on Trần Phú Street, her fingers still slick with scallion oil, tapped the screen with her little finger to confirm my transfer. In Huế, a silver-haired cyclo driver, whom I’d taken for the last bastion of paper money, brought out his phone and showed off his QR code as proudly as a medal, then named his fare in the tone of a man who had made his peace with the new world and saw no need to discuss it further. I noticed that the polymer notes that had passed through millions of hands in the markets now lay still in my wallet like tickets for a train that no longer ran. There was a curious elegance to the way the pavement economy, which lived on haggling and small change, had switched to an invisible language without missing a beat.',
    ],
    caption: ['Phố lên đèn, Hội An', 'Lantern hour, Hoi An'],
    bridge: [
      'Đến Sài Gòn thì tôi đã hết cả bối rối lẫn tiền mặt. Trong một con hẻm ở quận 3, chị bán chè chiều đẩy xe qua trước cửa quán cà phê, chiếc loa nhỏ gắn trên xe thông báo từng khoản tiền vào như một người kế toán thầm thì. Tôi gọi một ly chè khúc bạch, quét mã, nghe tiếng "ting" quen thuộc, và nhận ra rằng đã bốn ngày rồi tôi chưa chạm vào một tờ tiền nào. Điều khiến tôi bận lòng không phải là sự tiện lợi, vốn hiển nhiên đến mức chẳng đáng bàn, mà là một thứ mất mát nhỏ và khó gọi tên: khoảnh khắc những ngón tay chạm nhau khi trả tiền thừa, cái liếc mắt giữa hai người xa lạ đang thỏa thuận về giá trị của một thứ gì đó. Chị bán chè ngẩng lên, mỉm cười, nói "Cảm ơn em nha" rồi đẩy xe đi tiếp. Tôi đứng nhìn theo cho đến khi tiếng loa nhỏ dần cuối hẻm, tay vẫn cầm chiếc điện thoại, và nghĩ rằng có lẽ ta chưa bao giờ thực sự trả tiền bằng tiền. Ta trả bằng cái nhìn ấy, và nó vẫn còn, dù đã đổi chỗ ở.',
      'By Saigon I’d run out of both embarrassment and cash. In an alley in District 3, a woman selling chè in the afternoon pushed her cart past the café, a little loudspeaker attached to it announcing each incoming payment like an accountant speaking in a whisper. I ordered a glass of chè khúc bạch, scanned the code, heard the familiar “ting” and realised it had been four days since I’d touched a banknote. What stayed with me wasn’t the convenience, which was too obvious to be worth discussing, but a small loss that was hard to name: the instant when fingers brush as change is handed back, the glance between two strangers coming to an agreement about what something is worth. The woman looked up, smiled, said “Cảm ơn em nha” — “Thanks, dear” — and pushed her cart on down the alley. I stood watching until the sound of the loudspeaker faded away, my phone still in my hand, and thought that perhaps we’d never really paid for anything with money. We paid with that glance, and it was still there, though it had moved.',
    ],
    product:'PVConnect · QR Pay',
    cta:['Khám phá PVConnect','Discover PVConnect'],
    tip:['Nguồn thanh toán khả dụng có thể là tài khoản thanh toán hoặc thẻ tín dụng, tùy mã và giao dịch. Thanh toán qua PVConnect không tự động được hưởng ưu đãi WOW.', 'Available payment sources may include a current account or credit card, depending on the code and transaction. PVConnect payments do not automatically earn WOW benefits.'],
    action:'qr'
  },
};
