/* =========================================================
   网站内容都在这里改 ✦
   - 写新日记：在 POSTS 最前面复制一段 { ... }，改成你的内容
   - 正文 body 里每一段是一个 "..."，用逗号隔开
   - 放照片：{ img: "assets/img/xx.jpg", alt: "描述", caption: "小字说明" }
   - 放链接：{ link: "https://...", text: "显示的文字" }
   - 卡片封面换成照片：cover: "assets/img/xx.jpg"（coverPos 调位置）
   - 收藏：改 TREASURES。photo = 铺满的照片，img = 留白居中的小图，都填 assets/ 里的路径
   - 收藏卡片加 body: [...] 就能点开看详情（写法和日记正文一样，还能用 { list: ["a", "b"] } 列清单）
   ========================================================= */

const POSTS = [
  {
    date: "Dec 2026",
    tag: "Projects",
    title: "Side project: ClinVar Variant Explorer",
    mark: "code",
    cover: "assets/img/diary-clinvar-explorer.jpg",
    coverPos: "50% 0%",
    color: "linear-gradient(135deg, #d9ccff, #cfe3ff)",
    excerpt: "An interactive explorer for ClinVar variants in the 84 ACMG SF v3.3 genes, built to practice working with variant data and visualization.",
    body: [
      "I built a side project to practice working with variant data and visualization: an interactive ClinVar Variant Explorer.",
      { link: "https://luckyzoe186-wzy.github.io/clinvar-variant-explorer/", text: "✦ Try the explorer" },
      { link: "https://github.com/luckyzoe186-wzy/clinvar-variant-explorer", text: "View the code on GitHub" },
      { img: "assets/img/diary-clinvar-explorer.jpg", alt: "Screenshot of the ClinVar Variant Explorer showing FBN1 variant counts and a plot of variants along the protein", caption: "FBN1 in the explorer" },
      "For any of the 84 ACMG SF v3.3 genes, it shows where ClinVar variants fall along the protein relative to UniProt domains, split by classification. It also shows how classification depends on variant consequence (missense, nonsense, splice and so on), the review status (star level) behind each classification and when variants were last evaluated. There is a filterable variant table with links back to ClinVar.",
      "For five genes (BRCA1, TP53, FBN1, MYH7 and LDLR), I also compared AlphaMissense scores with ClinVar labels using a Mann-Whitney U test, a confusion matrix at the published thresholds, and a calibration plot. AlphaMissense separated P/LP from B/LB variants well (AUC 0.92–0.99). This is partly circular, though, because its thresholds were tuned on ClinVar. Between 11% and 54% of VUS in these genes score above the likely-pathogenic threshold.",
      "The project uses only public data (ClinVar, UniProt and AlphaMissense) and none of the lab's data. It is meant for learning only, not for clinical use. I built it in Python (pandas, Plotly), with unit tests for the data-cleaning steps.",
      "I'd love to hear feedback, especially on whether the analyses are framed well, or on questions you think would be more useful to explore.",
    ],
  },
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
  {
    title: "On repeat",
    note: "“Hong Kong” by The Weeknd feat. 王菲",
    bg: "linear-gradient(135deg,#ffc6da,#ffe6a8)", photo: "assets/img/col/music.svg", tape: "rgba(203,184,246,.8)",
    body: [
      "The song I can't stop playing right now: “Hong Kong” by The Weeknd, featuring 王菲 (Faye Wong). It samples her 1993 ballad “季候風” (Monsoon).",
      { link: "https://www.youtube.com/results?search_query=The+Weeknd+Hong+Kong+Official+Music+Video", text: "▶ Watch the official music video on YouTube" },
    ],
  },
  { title: "My kitty", note: "So soft and squishy to hug", bg: "linear-gradient(135deg,#fff,#ffe1ec)", img: "assets/img/me-blonde.png", tape: "rgba(168,230,207,.8)" },
  {
    title: "Places to go",
    note: "Next stop: Beijing, my hometown",
    bg: "linear-gradient(135deg,#b8e8ff,#e5d4ff)", photo: "assets/img/col/travel.svg",
    body: [
      "Coming up next: a trip home to Beijing, China, my hometown. ✦",
      "Places on my list:",
      { list: ["New York", "Iceland (St. Louis is getting a nonstop flight to Reykjavík!)", "Hokkaido, Japan", "Hong Kong"] },
      { link: "https://www.stlpr.org/economy-business/2026-10-07/st-louis-nonstop-flight-icelandair-service", text: "✈ St. Louis → Iceland nonstop (St. Louis Public Radio)" },
    ],
  },
  {
    title: "Dessert map",
    note: "La Bonne Bouchée Patisserie & Cafe",
    bg: "linear-gradient(135deg,#ffe0c2,#ffb8cf)", photo: "assets/img/col/sweets.svg", tape: "rgba(255,182,206,.8)",
    body: [
      "My favorite spot for little cakes: La Bonne Bouchée Patisserie & Cafe, a French bakery and café in Creve Coeur, St. Louis.",
      { link: "https://www.google.com/maps/search/?api=1&query=La+Bonne+Bouch%C3%A9e+Patisserie+Cafe+12344+Olive+Blvd+Creve+Coeur+MO", text: "📍 Find it on Google Maps" },
    ],
  },
  { title: "Favorite colors", note: "Lemon yellow × cherry-blossom pink", bg: "#fff6c4", photo: "assets/raw/swirl-yellow.jpg" },
  {
    title: "Zoe in amino acids",
    note: "My name, spelled as a tiny peptide",
    bg: "linear-gradient(135deg,#d4f5e6,#e6dcff)", photo: "assets/img/col/amino.svg", tape: "rgba(203,184,246,.8)",
    body: [
      "Proteins are written with one-letter codes for their amino acids, and it turns out every letter of my name is one of them!",
      { list: ["Z: Glx, which stands for glutamic acid or glutamine when you can't tell which", "O: pyrrolysine, the rare “22nd amino acid”", "E: glutamic acid (glutamate)"] },
      "So Z-O-E is a perfectly good little peptide. ✦",
    ],
  },
  {
    title: "Protein of the year: GLI2",
    note: "The zinc-finger protein I study",
    bg: "linear-gradient(135deg,#d9ccff,#ffd6e7)", photo: "assets/img/col/gli2.svg", tape: "rgba(255,182,206,.8)",
    body: [
      "GLI2 is a transcription factor in the Sonic Hedgehog signaling pathway, which helps shape the brain, spinal cord, face and limbs. It grabs DNA with its zinc fingers and switches target genes on.",
      "It's the protein behind my research project in the Baldridge Lab. You can spin its predicted 3D structure around in AlphaFold:",
      { link: "https://alphafold.ebi.ac.uk/entry/P10070", text: "✦ GLI2 in 3D (AlphaFold)" },
      { link: "https://www.uniprot.org/uniprotkb/P10070/entry", text: "GLI2 on UniProt" },
    ],
  },
  {
    title: "My toolbox",
    note: "What I reach for when working with data",
    bg: "linear-gradient(135deg,#fff3c4,#ffd1e1)", photo: "assets/img/col/toolbox.svg", tape: "rgba(168,230,207,.8)",
    body: [
      "The tools I use most for data science and research:",
      { list: ["R and RStudio, for stats and plots", "Python, with pandas, NumPy and Plotly", "Git and GitHub, to keep track of my code", "The All of Us Researcher Workbench, for my lab project"] },
      "And always a warm drink nearby. ☕",
    ],
  },
];
