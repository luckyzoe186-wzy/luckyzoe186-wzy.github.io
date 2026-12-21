/* =========================================================
   网站内容都在这里改 ✦
   - 写新日记：在 POSTS 最前面复制一段 { ... }，改成你的内容
   - 正文 body 里每一段是一个 "..."，用逗号隔开
   - 放照片：{ img: "assets/img/xx.jpg", alt: "描述", caption: "小字说明" }
   - 放链接：{ link: "https://...", text: "显示的文字" }
   - 卡片封面换成照片：cover: "assets/img/xx.jpg"（coverPos 调位置）
   - 收藏：改 TREASURES。photo = 铺满的照片，img = 留白居中的小图，都填 assets/ 里的路径
   ========================================================= */

const POSTS = [
  {
    date: "Nov 20, 2026",
    tag: "Music",
    title: "Singing “To My Youth” at Pl4y",
    mark: "sing",
    cover: "assets/img/diary-pl4y.jpg",
    coverPos: "50% 30%",
    color: "linear-gradient(135deg, #cfe3ff, #ffd6e7)",
    excerpt: "I sang “To My Youth” by BOL4 on stage at Pl4y.",
    body: [
      "On November 20, 2026, I sang “To My Youth” (나의 사춘기에게) by BOL4 at Pl4y.",
      { img: "assets/img/diary-pl4y.jpg", alt: "Zoe singing into a microphone on stage in a blue striped dress", caption: "On stage at Pl4y · Nov 20, 2026" },
      "It's a soft, bittersweet song, a little like a letter to your younger self. Have a listen:",
      { link: "https://open.spotify.com/search/BOL4%20To%20My%20Youth", text: "♪ “To My Youth” by BOL4 on Spotify" },
    ],
  },
  {
    date: "Nov 6, 2026",
    tag: "Lab",
    title: "My poster at the Fall 2026 Undergraduate Research Symposium",
    mark: "lab",
    cover: "assets/img/diary-symposium.jpg",
    coverPos: "30% 40%",
    color: "linear-gradient(135deg, #d9ccff, #cfe3ff)",
    excerpt: "Presenting my GLI2 project from Dr. Baldridge's lab at WashU's undergraduate research symposium.",
    body: [
      "On November 6, 2026, I presented a poster at WashU's Fall 2026 Undergraduate Research Symposium.",
      { img: "assets/img/diary-symposium.jpg", alt: "Zoe smiling next to her research poster at the symposium", caption: "Poster #23 · Fall 2026 Undergraduate Research Symposium" },
      "The project comes from Dr. Dustin Baldridge's lab in the Department of Pediatrics at WashU School of Medicine. Its title is “Functional Evidence to Reclassify GLI2 Variants of Uncertain Significance.”",
      "GLI2 is a transcription factor in the Sonic Hedgehog signaling pathway, which helps shape the brain, face and limbs. Many GLI2 variants found in patients are labeled “variants of uncertain significance,” so doctors can't use them to guide a diagnosis. Our lab used deep mutational scanning to measure how nearly every possible change in GLI2's DNA-binding domain affects its function.",
      "I used those functional scores to build histograms, ROC curves and Sankey diagrams. The scores line up with what is already known clinically, hold their own against leading computational predictors, and can help move uncertain variants toward benign or pathogenic.",
      "Next, I'll use the All of Us Research Program to see whether people who carry these variants show different traits.",
      "Thank you to the Baldridge Lab for mentoring me through all of it. ✦",
    ],
  },
  {
    date: "Lunar New Year 2026",
    tag: "Music",
    title: "Guitar and vocals at the WUCC Year of the Horse Gala",
    mark: "gala",
    cover: "assets/img/diary-wucc-horse.jpg",
    coverPos: "50% 58%",
    color: "linear-gradient(135deg, #ffc9c9, #ffe7b8)",
    excerpt: "Playing guitar and singing at WUCC's Spring Festival Gala for the Year of the Horse.",
    body: [
      "For the Year of the Horse, I played guitar and sang at WUCC's Spring Festival Gala.",
      { img: "assets/img/diary-wucc-horse.jpg", alt: "Zoe playing an acoustic guitar and singing into a red microphone on a dark stage", caption: "WUCC Spring Festival Gala · Year of the Horse" },
    ],
  },
  {
    date: "2025",
    tag: "Music",
    title: "Singing “number one girl” at Pl4y 2025",
    mark: "sing",
    cover: "assets/img/diary-pl4y-2025.jpg",
    coverPos: "50% 38%",
    color: "linear-gradient(135deg, #d6c8ff, #ffd6e7)",
    excerpt: "My vocal performance at Pl4y 2025: “number one girl” by ROSÉ.",
    body: [
      "At Pl4y 2025, I gave a vocal performance of “number one girl” by ROSÉ.",
      { img: "assets/img/diary-pl4y-2025.jpg", alt: "Zoe singing into a microphone on a stage lit in purple", caption: "Pl4y 2025" },
      { link: "https://open.spotify.com/search/ROS%C3%89%20number%20one%20girl", text: "♪ “number one girl” by ROSÉ on Spotify" },
    ],
  },
  {
    date: "Lunar New Year 2025",
    tag: "Music",
    title: "Singing at the WUCC Year of the Snake Gala",
    mark: "gala",
    cover: "assets/img/diary-wucc-snake.jpg",
    coverPos: "55% 30%",
    color: "linear-gradient(135deg, #cfe3ff, #ffe0ec)",
    excerpt: "On stage at WUCC's Spring Festival Gala for the Year of the Snake.",
    body: [
      "For the Year of the Snake, I sang at WUCC's Spring Festival Gala.",
      { img: "assets/img/diary-wucc-snake.jpg", alt: "Zoe in a light blue dress singing at a microphone stand on stage", caption: "WUCC Spring Festival Gala · Year of the Snake" },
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
