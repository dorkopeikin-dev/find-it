/**
 * Room catalogue. Zones are [x, y, width, height] in the 1000x667 photo space.
 */
export const ROOMS = [
{
 name:"הסלון | Living Room",
 image:"./rooms/living-room-1600.webp",
 items:[
  {id:"plant",he:"צמח ירוק",en:"Green plant",zones:[[20,190,260,220],[550,150,140,230]]},
  {id:"chair",he:"כורסה",en:"Armchair",zones:[[40,380,270,260],[190,335,195,135]]},
  {id:"table",he:"שולחן",en:"Table",zones:[[390,410,225,120]]},
  {id:"sofa",he:"ספה",en:"Sofa",zones:[[640,320,360,250]]},
  {id:"rug",he:"שטיח",en:"Rug",zones:[[120,520,800,147]]}
 ]
},
{
 name:"המטבח | Kitchen",
 image:"./rooms/kitchen-1600.webp",
 items:[
  {id:"counter",he:"משטח עבודה",en:"Countertop",zones:[[0,540,1000,127]]},
  {id:"cabinet",he:"ארונות מטבח",en:"Kitchen cabinets",zones:[[60,130,640,200],[730,95,270,90]]},
  {id:"stove",he:"כיריים",en:"Stovetop",zones:[[320,505,330,60]]},
  {id:"oven",he:"תנור",en:"Oven",zones:[[740,385,190,135]]}
 ]
},
{
 name:"חדר השינה | Bedroom",
 image:"./rooms/bedroom-1600.webp",
 items:[
  {id:"bed",he:"מיטה",en:"Bed",zones:[[190,260,640,300]]},
  {id:"lamp",he:"מנורת לילה",en:"Bedside lamp",zones:[[75,80,120,180],[595,88,85,140]]},
  {id:"pillow",he:"כריות",en:"Pillows",zones:[[250,190,360,130]]},
  {id:"bench",he:"ספסל",en:"Bench",zones:[[540,410,400,250]]},
  {id:"nightstand",he:"שידת לילה",en:"Nightstand",zones:[[0,255,220,230]]}
 ]
},
{
 name:"חדר המקלחת | Bathroom",
 image:"./rooms/bathroom-1600.webp",
 items:[
  {id:"sink",he:"כיור",en:"Sink",zones:[[625,445,240,120]]},
  {id:"mirror",he:"מראה",en:"Mirror",zones:[[690,0,310,330]]},
  {id:"bathtub",he:"אמבטיה",en:"Bathtub",zones:[[90,450,445,200]]},
  {id:"towel",he:"מגבת",en:"Towel",zones:[[70,165,80,175],[10,355,95,205]]},
  {id:"bathplant",he:"צמח",en:"Plant",zones:[[520,290,230,150]]}
 ]
},
{
 name:"חדר האוכל | Dining Room",
 image:"./rooms/dining-room-1600.webp",
 items:[
  {id:"diningtable",he:"שולחן אוכל",en:"Dining table",zones:[[290,390,430,90]]},
  {id:"chairs",he:"כיסאות",en:"Chairs",zones:[[210,440,570,210]]},
  {id:"vase",he:"אגרטל",en:"Vase",zones:[[345,280,45,95]]},
  {id:"lamp",he:"מנורה",en:"Lamp",zones:[[400,120,200,90],[220,170,100,110]]}
 ]
},
{
 name:"חדר עבודה מודרני | Modern Office",
 image:"./rooms/modern-office-1600.webp",
 items:[
  {id:"desk",he:"שולחן עבודה",en:"Office desk",zones:[[170,344,680,323]]},
  {id:"computer",he:"מחשב",en:"Computer",zones:[[460,224,155,157]]},
  {id:"chair",he:"כיסא משרדי",en:"Office chair",zones:[[230,314,245,353]]},
  {id:"bookshelf",he:"כוננית ספרים",en:"Bookshelf",zones:[[480,0,520,329]]},
  {id:"lamp",he:"מנורת שולחן",en:"Desk lamp",zones:[[655,247,130,142]]},
  {id:"window",he:"חלון",en:"Window",zones:[[0,0,180,434]]}
 ]
},
{
 name:"חדר לגו מודרני | Modern LEGO Room",
 image:"./rooms/modern-lego-room-1600.webp",
 items:[
  {id:"legoworktable",he:"שולחן הרכבה",en:"LEGO building table",zones:[[295,380,455,110]]},
  {id:"legostorage",he:"מגירות אחסון לחלקים",en:"LEGO storage drawers",zones:[[775,140,205,510],[295,440,80,190]]},
  {id:"legobins",he:"קופסאות מיון לחלקים",en:"Sorting bins",zones:[[262,45,485,125]]},
  {id:"legochair",he:"כיסא עבודה",en:"Work chair",zones:[[410,400,135,240]]},
  {id:"legolamp",he:"מנורת שולחן",en:"Desk lamp",zones:[[350,240,90,120],[560,255,80,95]]},
  {id:"legoplant",he:"עציץ",en:"Plant",zones:[[125,240,140,340]]}
 ]
},
{
 name:"מרפסת | Balcony",
 image:"./rooms/balcony-1600.webp",
 items:[
  {id:"balconyrailing",he:"מעקה המרפסת",en:"Balcony railing",zones:[[0,110,1000,230]]},
  {id:"outdoorchair",he:"כורסה חיצונית",en:"Outdoor armchair",zones:[[0,290,350,377]]},
  {id:"outdoortable",he:"שולחן חוץ",en:"Outdoor table",zones:[[350,425,305,210]]},
  {id:"plantshelf",he:"מדף עציצים",en:"Plant shelf",zones:[[670,290,195,210]]},
  {id:"pouf",he:"פוף קש",en:"Woven pouf",zones:[[810,510,190,135]]}
 ]
},
{
 name:"ספרייה | Library",
 image:"./rooms/library-1600.webp",
 items:[
  {id:"bookshelves",he:"המדף העליון",en:"Top shelf",zones:[[0,0,1000,110]]},
  {id:"whitebooks",he:"ספרים לבנים",en:"White books",zones:[[325,330,240,50]]},
  {id:"redbooks",he:"ספרים אדומים",en:"Red books",zones:[[175,200,115,90],[380,520,145,50]]},
  {id:"bookstack",he:"ערימת ספרים",en:"Stack of books",zones:[[0,575,80,90]]}
 ]
},
{
 name:"סלון מודרני | Modern Living Room",
 image:"./rooms/modern-living-room-1600.webp",
 items:[
  {id:"sofa",he:"ספה",en:"Sofa",zones:[[75,360,365,280]]},
  {id:"table",he:"שולחנות קפה",en:"Coffee tables",zones:[[450,440,160,110],[590,455,120,150]]},
  {id:"lamp",he:"מנורות תלויות",en:"Pendant lights",zones:[[465,220,100,70]]},
  {id:"plant",he:"צמח",en:"Plant",zones:[[470,395,65,65]]},
  {id:"painting",he:"ציור",en:"Painting",zones:[[895,160,105,290]]}
 ]
},
{
 name:"חדר ילדים | Kids Room",
 image:"./rooms/kids-room-1600.webp",
 items:[
  {id:"kidsbedleft",he:"מיטה שמאלית",en:"Left bed",zones:[[240,265,310,280]]},
  {id:"kidsbedright",he:"מיטה ימנית",en:"Right bed",zones:[[513,265,320,250]]},
  {id:"kidsnightstand",he:"שידת לילה",en:"Nightstand",zones:[[423,345,97,85]]},
  {id:"kidsrug",he:"שטיח",en:"Rug",zones:[[340,515,447,135]]},
  {id:"kidselephant",he:"פיל צעצוע",en:"Toy elephant",zones:[[513,530,70,70]]},
  {id:"kidscloud",he:"מנורת ענן",en:"Cloud lamp",zones:[[445,15,140,75]]}
 ]
},
{
 name:"חדר מלון | Hotel Room",
 image:"./rooms/hotel-room-1600.webp",
 items:[
  {id:"hotelbed",he:"מיטה זוגית",en:"Double bed",zones:[[425,325,525,270]]},
  {id:"bathrobe",he:"חלוק רחצה",en:"Bathrobe",zones:[[0,50,160,455]]},
  {id:"lamp",he:"מנורה",en:"Lamp",zones:[[620,310,75,85],[945,335,55,105]]},
  {id:"table",he:"שולחן כתיבה",en:"Desk",zones:[[160,355,120,90]]},
  {id:"hotelart",he:"תמונת קיר",en:"Wall art",zones:[[730,55,220,200]]}
 ]
},
{
 name:"חדר כביסה | Laundry Room",
 image:"./rooms/laundry-room-1600.webp",
 items:[
  {id:"washer",he:"מכונת כביסה",en:"Washing machine",zones:[[295,200,340,415]]},
  {id:"wickerbaskets",he:"סלי נצרים",en:"Wicker baskets",zones:[[215,100,110,140],[115,270,100,140],[225,420,80,140]]},
  {id:"basket",he:"שק כביסה",en:"Laundry bag",zones:[[755,365,245,300]]},
  {id:"shelf",he:"מדף עץ",en:"Wooden shelf",zones:[[640,0,190,360]]},
  {id:"laundryplant",he:"עציץ",en:"Plant",zones:[[30,415,160,180]]}
 ]
},
{
 name:"חדר ארונות | Dressing Room",
 image:"./rooms/dressing-room-1600.webp",
 items:[
  {id:"wardrobe",he:"ארונות בגדים",en:"Wardrobes",zones:[[55,10,315,650],[760,15,165,545],[370,170,180,225]]},
  {id:"mirror",he:"מראה עגולה",en:"Round mirror",zones:[[580,250,112,136]]},
  {id:"closetisland",he:"אי אחסון",en:"Storage island",zones:[[395,385,205,235]]},
  {id:"bench",he:"ספסל ישיבה",en:"Bench",zones:[[630,450,150,115]]},
  {id:"closetrug",he:"שטיח",en:"Rug",zones:[[200,560,750,107]]}
 ]
},
{
 name:"חדר ישיבות | Meeting Room",
 image:"./rooms/meeting-room-1600.webp",
 items:[
  {id:"meetingtable",he:"שולחן ישיבות",en:"Meeting table",zones:[[330,330,400,150]]},
  {id:"meetingchairs",he:"כיסאות",en:"Chairs",zones:[[300,330,170,130],[520,345,120,160]]},
  {id:"screen",he:"מסך",en:"Screen",zones:[[500,240,110,70]]},
  {id:"meetinglights",he:"מנורות תלויות",en:"Pendant lights",zones:[[440,200,85,90]]}
 ]
},
{
 name:"בית קפה | Cafe",
 image:"./rooms/cafe-1600.webp",
 items:[
  {id:"cafetable",he:"שולחן",en:"Table",zones:[[710,460,280,200]]},
  {id:"cafechair",he:"כיסאות",en:"Chairs",zones:[[235,440,250,220],[525,450,140,165]]},
  {id:"cafetree",he:"עץ בעציץ",en:"Potted tree",zones:[[515,120,210,330]]},
  {id:"counter",he:"דלפק",en:"Counter",zones:[[100,340,330,110]]},
  {id:"chalkboard",he:"לוח גיר",en:"Chalkboard menu",zones:[[0,150,300,190]]}
 ]
},
{
 name:"מסעדה | Restaurant",
 image:"./rooms/restaurant-1600.webp",
 items:[
  {id:"restauranttable",he:"שולחן אוכל",en:"Dining table",zones:[[560,450,300,150]]},
  {id:"breadbasket",he:"סל לחם",en:"Bread basket",zones:[[0,300,250,180]]},
  {id:"plates",he:"צלחת",en:"Plate",zones:[[270,300,540,165]]},
  {id:"glasses",he:"כוסות",en:"Glasses",zones:[[20,30,280,210]]}
 ]
},
{
 name:"חדר כושר | Gym",
 image:"./rooms/gym-1600.webp",
 items:[
  {id:"weights",he:"משקולות",en:"Dumbbells",zones:[[85,290,315,280],[420,290,180,45]]},
  {id:"bench",he:"ספסל אימון",en:"Workout bench",zones:[[455,480,320,160],[490,380,235,100]]},
  {id:"machine",he:"מכשיר כושר",en:"Gym machine",zones:[[860,55,140,470],[725,240,175,195]]},
  {id:"gymwindows",he:"חלונות",en:"Windows",zones:[[370,75,455,200]]}
 ]
},
{
 name:"גינה אמיתית | Real Garden",
 image:"./rooms/real-garden-1600.webp",
 items:[
  {id:"gardenpath",he:"שביל בגינה",en:"Garden path",zones:[[440,370,210,170],[875,480,125,187]]},
  {id:"gardenflowers",he:"ערוגות פרחים",en:"Flower beds",zones:[[400,470,450,197],[0,400,250,90]]},
  {id:"gardentrees",he:"עצים",en:"Trees",zones:[[640,0,360,480],[0,0,1000,170],[0,170,150,497]]},
  {id:"gardenlawn",he:"מדשאה",en:"Lawn",zones:[[130,440,330,150]]}
 ]
}
];
