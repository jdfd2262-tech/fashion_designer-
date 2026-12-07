(() => {
  const pageNumbers = [2, 3, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27];
  const fragaPages = pageNumbers.map((number) => ({
    src: `assets/images/fragaligence/pages/page-${String(number).padStart(2, "0")}.jpg`,
    label: `Portfolio page ${String(number).padStart(2, "0")}`,
    group: "Portfolio pages"
  }));

  const fragaShoot = [
    ["vulnerability", "Vulnerability", 7], ["anxiety", "Anxiety", 11],
    ["insecurity", "Insecurity", 9], ["resilience", "Resilience", 9],
    ["healing", "Healing", 10], ["acceptance", "Acceptance", 11]
  ].flatMap(([key, title, count]) => Array.from({ length: count }, (_, index) => ({
    src: `assets/images/fragaligence/looks/${key}/photo-${String(index + 1).padStart(2, "0")}.jpg`,
    label: `${title} — photoshoot ${String(index + 1).padStart(2, "0")}`,
    group: `Lookbook / ${title}`
  })));
  const fragaSketches = Array.from({ length: 5 }, (_, index) => ({
    src: `assets/images/fragaligence/sketches/sketch-${String(index + 1).padStart(2, "0")}.png`,
    label: `Fragaligence sketch ${String(index + 1).padStart(2, "0")}`,
    group: "Sketchbook"
  }));
  const geometrySequence = [
    ["01-front.jpg", "Front"], ["02-concept-board.jpg", "Concept board"],
    ["03-brand-board.jpg", "Brand board"], ["04-consumer-board.jpg", "Consumer board"],
    ["05-mood-board.jpg", "Mood board"], ["06-season-board.jpg", "Season board"],
    ["07-colour-palette.jpg", "Colour palette"], ["08-collection-lineup.jpg", "Collection lineup"]
  ].map(([file, label]) => ({ src: `assets/images/geometry/${file}`, label, group: "Collection development" }));

  const neuroSequence = [
    ["01-concept-board.jpg", "Concept board"], ["02-makara-motif-extraction.jpg", "Makara motif extraction"],
    ["03-material-direction.jpg", "Material direction"], ["04-makara-texture-study.jpg", "Architectural lace and Makara texture study"],
    ["05-makara-pattern.jpg", "Makara tail-inspired organic pattern"], ["06-fabric-manipulation.jpg", "Fabric manipulation moodboard"],
    ["07-fabric-experiments.jpg", "Fashion fabric experimentation"], ["08-sketches.jpg", "Thumbnail sketches"],
    ["09-collection-lineup.jpg", "Range board"], ["10-development-board.jpg", "Collection development"],
    ["11-development-look.jpg", "Look development board"], ["12-look-03-cad.jpg", "Look 03 technical development"],
    ["13-look-05-cad.jpg", "Look 05 technical development"]
  ].map(([file, label]) => ({ src: `assets/images/neuromagination/${file}`, label, group: "Concept and development" }));
  const neuroPhotos = Array.from({ length: 10 }, (_, index) => ({
    src: `assets/images/neuromagination/photoshoot-${String(index + 1).padStart(2, "0")}.jpg`,
    label: `Neuromagination photoshoot ${String(index + 1).padStart(2, "0")}`,
    group: "Fashion shoot"
  }));

  window.SITE_DATA = {
    projects: [
      {
        id: "fragaligence", title: "Fragaligence", category: "Womenswear collection / Kintsugi",
        cover: "assets/images/fragaligence-home-card.jpg",
        alt: "Fragaligence concept artwork pairing a blurred fashion figure with circular silhouette studies",
        summary: "A conceptual womenswear collection exploring emotional imperfection through Kintsugi. Vulnerability, anxiety, insecurity, resilience, healing and acceptance become experimental silhouettes, distressed surfaces and expressive fabric details.",
        images: [...fragaPages, ...fragaShoot, ...fragaSketches],
        links: [
          { label: "View the interactive lookbook", href: "https://heyzine.com/flip-book/e895ae4bf4.html", external: true },
          { label: "Download the lookbook PDF", href: "assets/reports/fragaligence-lookbook.pdf", download: true }
        ]
      },
      {
        id: "geometry", title: "Geometry", category: "Concept collection / Silhouette",
        cover: "assets/images/geometry-home-card.jpg",
        alt: "Geometry concept collage with sculptural form studies, contrasting colour rings and portrait details",
        summary: "This project explores the relationship between geometry, exaggerated silhouettes, sculptural volumes and unconventional forms, inspired by Gareth Pugh’s avant-garde design philosophy. Drawing on bold shapes, dramatic proportions and contrasting dark tones, the conceptual collection comes to life through fashion illustration, watercolour, mixed media and experimental drawing techniques.",
        images: geometrySequence
      },
      {
        id: "neuromagination", title: "Neuromagination", category: "Concept collection / Cultural research",
        cover: "assets/images/neuromagination/01-concept-board.jpg",
        alt: "Opening concept board for Neuromagination, exploring the Makara motif and collection direction",
        summary: "A conceptual fashion collection exploring Neuromagination through the reinterpretation of the traditional Sri Lankan Makara motif. It blends cultural heritage, contemporary luxury aesthetics, batik techniques and experimental textile manipulations to create imaginative, sculptural silhouettes for the avant-garde fashion label Eclipse.",
        images: [...neuroSequence, ...neuroPhotos]
      }
    ],
    professional: [
      {
        id: "garment-design", title: "Commercial apparel design", category: "Garment concepts / Collection development",
        description: "Commercial garment concepts for fashion brands, spanning denims and hypertwills, modest wear and streetwear. The work develops silhouettes, embellishment, fabric detail and product presentation from client direction.",
        cardDescription: "Womenswear concepts across denim, modest wear and contemporary streetwear.",
        cover: "assets/images/commercial-apparel-design.png",
        coverAlt: "Selected commercial apparel design from Ashira’s client work"
      },
      {
        id: "technical-development", title: "Apparel CAD & Technical Development", category: "Technical drawings / Tech packs",
        description: "Technical garment drawings, colourways and product-development pages prepared for review and production. The archive includes denim, sportswear, casualwear, cycling and sample work.",
        cardDescription: "Apparel drawings, colourways and technical packs for product development.",
        cover: "assets/images/apparel-cad-range-plan.png",
        coverAlt: "Technical apparel CAD and development sheet"
      },
      {
        id: "textile-surface", title: "Textile & surface design", category: "Appliqué / Embroidery / Print",
        description: "Surface ideas developed across appliqué placement, embroidery, repeat patterns and garment graphics. The collection view keeps style groups together so details can be compared at a useful scale.",
        cardDescription: "Surface work across embroidery, print, repeat patterns and appliqué.",
        cover: "assets/images/textile-surface-design.png",
        coverAlt: "Appliqué and textile surface design sample"
      },
      {
        id: "visual-communication", title: "Graphic & visual communication", category: "Branding / Digital content",
        description: "Visual systems and campaign material for brand communication, including skincare branding, digital layouts, business-profile work and product graphics.",
        cardDescription: "Brand identities, campaign systems and digital communication across print and screen.",
        coverAlt: "Pure Xpressions skincare brand communication sample",
        links: [{ label: "View Fiberglass business profile", href: "assets/work/pdf/fiberglass-business-profile.pdf", external: true }]
      }
    ],
    reports: [
      {
        title: "The Nodes of Emotion and Fashion",
        subtitle: "Psychological Influences of Clothing Choices",
        description: "An exploration of the psychological, emotional and social factors that influence how people choose and interact with clothing.",
        type: "Fashion psychology / Consumer behaviour / Fashion design",
        cover: "assets/reports/covers/nodes-of-emotion.jpg", pdf: "assets/reports/nodes-of-emotion.pdf", category: "Fashion & design research"
      },
      {
        title: "Fashion and Textile Practices",
        subtitle: "Historical to contemporary contexts",
        description: "A study of clothing and textile practices as they develop from historical traditions into contemporary design and innovation.",
        type: "Fashion / Textile practice / Historical research",
        cover: "assets/reports/covers/fashion-and-textile-practices.jpg", pdf: "assets/reports/fashion-and-textile-practices.pdf", category: "Fashion & design research"
      },
      {
        title: "Influence of Cubism on Modern Art",
        subtitle: "Pablo Picasso and the contexts around Cubism",
        description: "An investigation of Cubism’s influence on modern art and the historical, social and cultural contexts that shaped the movement.",
        type: "Art history / Visual culture / Contextual research",
        cover: "assets/reports/covers/influence-of-cubism.jpg", pdf: "assets/reports/influence-of-cubism.pdf", category: "Art & visual culture"
      },
      {
        title: "Balenciaga",
        subtitle: "Brand identity, strategy and market position",
        description: "A brand study covering Balenciaga’s history, identity, creative direction, products, marketing, audiences and seasonal positioning.",
        type: "Fashion brand research / Marketing / Consumer analysis",
        cover: "assets/reports/covers/balenciaga-research.jpg", pdf: "assets/reports/balenciaga-research.pdf", category: "Fashion & design research"
      },
      {
        title: "Nike’s Digital Marketing Techniques",
        subtitle: "Engagement and brand-building online",
        description: "A secondary-research case study of social media, online advertising, customer engagement and digital brand-building.",
        type: "Digital marketing / Qualitative / Case study",
        cover: "assets/reports/covers/nike-digital-marketing.jpg", pdf: "assets/reports/nike-digital-marketing.pdf", category: "Branding & marketing research"
      },
      {
        title: "Branding and Identity",
        subtitle: "Personal, international and local brands",
        description: "A mixed-methods comparison of brand histories, visual identities, marketing and consumer perceptions using secondary research, questionnaires and an interview.",
        type: "Brand identity / Comparative analysis / Primary & secondary research",
        cover: "assets/reports/covers/brand-identity-research.jpg", pdf: "assets/reports/brand-identity-research.pdf", category: "Branding & marketing research"
      }
    ]
  };
})();



