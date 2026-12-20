/* =========================================================
   网站内容都在这里改 ✦
   - 写新日记：在 POSTS 最前面复制一段 { ... }，改成你的内容
   - 正文 body 里每一段是一个 "..."，用逗号隔开
   - 收藏：改 TREASURES。photo = 铺满的照片，img = 留白居中的小图，都填 assets/ 里的路径
   ========================================================= */

const POSTS = [
  {
    date: "Dec 20, 2026",
    tag: "Daily",
    title: "My little moon is open!",
    mark: "hello",
    color: "linear-gradient(135deg, #ffd1e1, #ffe9b8)",
    excerpt: "I finally made myself a little corner for all the small, scattered things that make me happy.",
    body: [
      "(This is a sample post. Replace it with your own words.)",
      "I've wanted a website of my own for a long time. It didn't need to be fancy, just pink, soft, and the kind of place that makes you smile when you visit.",
      "So here is my pink polka-dot moon. I live on top of it with my kitty, next to a stack of diaries, a jar of stars and a little mailbox. I'll be writing here bit by bit.",
      "Thanks for stopping by. If you want to say hi, head over to the mailbox and write me a letter.",
    ],
  },
  {
    date: "Dec 12, 2026",
    tag: "Lab",
    title: "A day spent with data",
    mark: "lab",
    color: "linear-gradient(135deg, #d9ccff, #ffd6e7)",
    excerpt: "A whole day of plotting, and my ROC curves finally look the way I want.",
    body: [
      "(Sample post)",
      "I spent the whole day in the lab wrestling with spreadsheets. This morning's plots were too ugly to look at, but after changing the colors and font sizes in the afternoon, they suddenly looked so much better.",
      "Research turns out to be a bit like decorating a room: the content is the frame, and the pretty details are what make people want to stay a little longer.",
    ],
  },
  {
    date: "Nov 28, 2026",
    tag: "Ramblings",
    title: "First hot cocoa of winter",
    mark: "cocoa",
    color: "linear-gradient(135deg, #ffe0c2, #ffc4d6)",
    excerpt: "Two marshmallows, slowly melting away. Today was a good day.",
    body: [
      "(Sample post)",
      "The weather turned cold all of a sudden, so I stopped by a café for my first hot cocoa of the year.",
      "The marshmallows melted little by little, like clouds falling into a chocolate lake. I took a photo and decided to keep it in my jar of stars.",
    ],
  },
  {
    date: "Nov 3, 2026",
    tag: "Reading",
    title: "What I'm reading lately",
    mark: "read",
    color: "linear-gradient(135deg, #c8f0de, #fff3b8)",
    excerpt: "A few pages before bed: the quietest part of my day.",
    body: [
      "(Sample post)",
      "Lately I read a few pages every night before bed. I'm not trying to read fast; whenever I find a line I love, I copy it into my journal.",
      "Maybe I'll start writing little book notes here.",
    ],
  },
];

const TREASURES = [
  { title: "On repeat", note: "The song I can't stop playing", bg: "linear-gradient(135deg,#ffc6da,#ffe6a8)", word: "music", tape: "rgba(203,184,246,.8)" },
  { title: "Now reading", note: "Ten pages before bed", bg: "linear-gradient(135deg,#d6c8ff,#ffd9e6)", word: "books" },
  { title: "My kitty", note: "So soft and squishy to hug", bg: "linear-gradient(135deg,#fff,#ffe1ec)", img: "assets/img/me-blonde.png", tape: "rgba(168,230,207,.8)" },
  { title: "Places to go", note: "Someday I'll see the northern lights", bg: "linear-gradient(135deg,#b8e8ff,#e5d4ff)", word: "travel" },
  { title: "Dessert map", note: "The best little cakes nearby", bg: "linear-gradient(135deg,#ffe0c2,#ffb8cf)", word: "sweets", tape: "rgba(255,182,206,.8)" },
  { title: "Favorite colors", note: "Lemon yellow × cherry-blossom pink", bg: "#fff6c4", photo: "assets/raw/swirl-yellow.jpg" },
];
