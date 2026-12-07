(() => {
  "use strict";
  const data = window.SITE_DATA;
  const media = window.WORK_MEDIA || [];
  if (!data) return;
  const $ = (selector, root = document) => root.querySelector(selector);
  const esc = (value = "") => String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const featured = $("#featuredProjects");
  const professional = $("#professionalProjects");
  const research = $("#researchList");
  const researchCurrentCategory = $("#researchCurrentCategory");
  const researchCurrentTitle = $("#researchCurrentTitle");
  const researchCurrentSubtitle = $("#researchCurrentSubtitle");
  const researchCurrentNumber = $("#researchCurrentNumber");
  const researchTotal = $("#researchTotal");
  const projectDialog = $("#projectDialog");
  const projectContent = $("#projectContent");
  const lightbox = $("#lightbox");
  let gallery = [];
  let activeIndex = 0;
  let lastTrigger = null;
  let projectHistoryEntry = false;
  let lightboxHistoryEntry = false;
  let contactAfterProjectClose = false;
  let fragaStageObserver = null;
  let stopFragaContentSwitch = () => {};
  let stopTextileMotion = () => {};
  const textileModelViews = new Set([
    "appliques-denims-plus-dark-wash-heart-applique-bootcut-dark-wash.jpg",
    "appliques-denims-plus-medium-wash-heart-applique-bootcut-bootcut-applique.jpg",
    "appliques-denims-plus-rinse-wash-butterfly-applique-bootcut-image.jpg",
    "appliques-denims-plus-rinse-wash-flower-applique-bootcut-image.jpg",
    "appliques-denims-plus-rinse-wash-heart-applique-bootcut-image.jpg",
    "appliques-denims-wide-leg-medium-wash-heart-applique-heart-applique-on-wide-leg-same-colour.jpg",
    "embroidery-bohemian-image.jpg",
    "embroidery-bow-and-heart-combo-embroidery-artwork-2.jpg",
    "embroidery-chain-embroidery-1.jpg",
    "embroidery-chain-embroidery-2.jpg",
    "embroidery-chain-embroidery-3.jpg",
    "embroidery-flower-and-stem-image.jpg",
    "embroidery-oak-leaf-back3d.jpg",
    "embroidery-oak-leaf-front-3d.jpg",
    "embroidery-pocket-embroideries-back-plus.jpg",
    "surface-prints-ash-shirt-urban-street-style-portrait.jpg",
    "surface-prints-black-tee-urban-wild-side-fashion-portrait.jpg",
    "surface-prints-brown-tee-nightlife-rebel-in-not-your-type.jpg",
    "surface-prints-white-and-pink-lace-tee-mockup-on-model.jpg",
    "surface-prints-white-shirt-with-lace-hem-urban-muse-in-warm-sunlight.jpg",
    "surface-prints-white-tee-sunlit-urban-street-style-portrait.jpg"
]);
  const textileModelView = (image) => textileModelViews.has(image.src.split("/").at(-1));
  const campaignLandscape = "assets/images/visual-communication/pure-xpressions-always-with-you-landscape.png";
  const campaignMedia = "(min-width: 760px) and (orientation: landscape)";
  const groupDescriptions = {
    "Portfolio pages": "The collection narrative, research and development presented as complete, readable pages.",
    "Collection development": "A focused sequence of concept, research and collection development boards.",
    "Concept and development": "From cultural research and material experiments to the finished collection direction.",
    "Fashion shoot": "Final looks from the collection, shown together at a comfortable viewing size.",
    "Denims & Hypertwills": "Commercial denim and hypertwill concepts developed for a US fashion brand, from silhouettes and washes to trims, detailing and product presentation.",
    "Modest wear": "Collection concepts developed for an affordable-luxury modest fashion label, informed by its audience, identity and seasonal trends.",
    "Streetwear": "Contemporary streetwear concepts developed around client brand direction, trend research and original garment artwork.",
    "Tommy Hilfiger": "Selected apparel CAD and technical development pages prepared for sample review.",
    "Denim Design": "Denim CAD Drawings.",
    "Pants": "Pants CAD Drawings.",
    "Cycling Jersey": "Cycling Jersey CAD Drawings.",
    "Legging and Vest": "Legging and Vest CAD Drawings.",
    "Appliques": "Appliqué artwork, placement and garment views grouped by style so construction and scale remain easy to compare.",
    "Embroidery": "Flat lays, garment views and close details gathered into one embroidery gallery.",
    "Textile Repeat Patterns": "Full-view repeat patterns with the design name visible below each image.",
    "Surface Prints": "Print artwork and garment applications presented together by design.",
    "Skincare Brand": "A coordinated brand system across packaging, print, campaign and digital applications.",
    "Pure Xpressions campaign": "Campaign artwork for Pure Xpressions, presented at full view so the poster typography and image remain visible.",
    "other Technical CADs": "Additional technical drawings and product development work.",
    "Fiberglass Brand": "Brand communication developed for a fiberglass business."
  };

  const groupSlug = (value) => String(value || "work").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  featured.innerHTML = data.projects.map((p, index) => `<button class="work-card work-card--reference-cover" type="button" data-project="${esc(p.id)}" data-reveal style="--reveal-index:${index}" aria-label="Explore ${esc(p.title)}"><span class="work-card-visual"><img src="${esc(p.cover)}" alt="${esc(p.alt)}" loading="lazy"><span class="card-open" aria-hidden="true">↗</span></span><span class="work-card-meta"><span>${esc(p.category)}</span><span aria-hidden="true">↗</span></span><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p></button>`).join("");

  const practiceOrder = ["garment-design", "visual-communication", "technical-development", "textile-surface"];
  professional.innerHTML = [...data.professional].sort((a, b) => practiceOrder.indexOf(a.id) - practiceOrder.indexOf(b.id)).map((p, index) => {
    const bucket = media.find((entry) => entry.id === p.id) || media.find((entry) => Array.isArray(entry.items) && entry.items[0]?.src.includes(`/work/${p.id}/`));
    const first = bucket?.items?.[0];
    const practiceCovers = {
      "garment-design": { src: "assets/images/practice-covers/commercial-apparel.jpg", alt: "Commercial apparel design studio with garment concepts, fabric swatches and apparel development." },
      "visual-communication": { src: "assets/images/practice-covers/graphic-visual-communication.jpg", alt: "Graphic and visual communication studio with branding, typography and digital design work." },
      "technical-development": { src: "assets/images/practice-covers/apparel-cad.jpg", alt: "Apparel CAD workspace with technical garment drawings, denim samples and development sheets." },
      "textile-surface": { src: "assets/images/practice-covers/surface-design.jpg", alt: "Textile and surface design studio with embroidery, print, fabric and repeat-pattern research." }
    };
    const selectedCover = practiceCovers[p.id];
    const cover = selectedCover?.src || p.cover || first?.src || "assets/ashira-mark.svg";
    const coverAlt = selectedCover?.alt || p.coverAlt;
    const visual = `<span class="practice-visual"><img src="${esc(cover)}" alt="${esc(coverAlt)}" loading="${index < 2 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}><span class="card-open" aria-hidden="true">↗</span></span>`;
    return `<button class="practice-card ${p.id === "visual-communication" ? "practice-card--visual-communication" : ""} ${p.id === "technical-development" ? "practice-card--technical-development" : ""}" type="button" data-professional="${esc(p.id)}" data-reveal style="--reveal-index:${index}">${visual}<h3>${esc(p.title)}</h3><p>${esc(p.cardDescription || p.description)}</p></button>`;
  }).join("");

  const archiveReports = data.reports;
  const researchReportCard = (report, index) => `<article class="research-item" data-reveal data-research-index="${index}" data-research-title="${esc(report.title)}" data-research-category="${esc(report.category)}" data-research-subtitle="${esc(report.subtitle)}" style="--reveal-index:${index % 2}"><a class="research-cover" href="${esc(report.pdf)}" target="_blank" rel="noopener" aria-label="View ${esc(report.title)}"><img src="${esc(report.cover)}" alt="Cover of ${esc(report.title)}" loading="lazy" decoding="async"></a><div class="research-copy"><span class="research-type">${esc(report.type)}</span><h3>${esc(report.title)}</h3><span class="research-subtitle">${esc(report.subtitle)}</span><p>${esc(report.description)}</p><div class="research-actions"><a href="${esc(report.pdf)}" target="_blank" rel="noopener">View report <span aria-hidden="true">↗</span></a><a href="${esc(report.pdf)}" download>Download PDF <span aria-hidden="true">↓</span></a></div></div></article>`;
  research.innerHTML = archiveReports.map((report, index) => researchReportCard(report, index)).join("");
  researchTotal.textContent = String(archiveReports.length).padStart(2, "0");
  const researchItems = [...research.querySelectorAll(".research-item")];
  let activeResearch = null;
  let researchFrame = 0;
  const updateResearchFocus = () => {
    researchFrame = 0;
    const section = $("#research");
    const sectionBounds = section.getBoundingClientRect();
    const center = window.innerHeight / 2;
    if (sectionBounds.top > center || sectionBounds.bottom < center) return;
    let closestItem = null;
    let closestDistance = Infinity;
    const visibleItems = researchItems.filter((item) => !item.hidden);
    visibleItems.forEach((item) => {
      const imageBounds = $(".research-cover", item).getBoundingClientRect();
      const distance = Math.abs((imageBounds.top + imageBounds.bottom) / 2 - center);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestItem = item;
      }
    });
    if (!closestItem || closestItem === activeResearch) return;
    activeResearch = closestItem;
    researchCurrentTitle.classList.remove("is-changing");
    researchCurrentCategory.textContent = closestItem.dataset.researchCategory;
    researchCurrentTitle.textContent = closestItem.dataset.researchTitle;
    researchCurrentSubtitle.textContent = closestItem.dataset.researchSubtitle;
    researchCurrentNumber.textContent = String(visibleItems.indexOf(closestItem) + 1).padStart(2, "0");
    researchItems.forEach((item) => item.classList.toggle("is-active", item === activeResearch));
    void researchCurrentTitle.offsetWidth;
    researchCurrentTitle.classList.add("is-changing");
  };
  const scheduleResearchFocus = () => {
    if (!researchFrame) researchFrame = requestAnimationFrame(updateResearchFocus);
  };
  window.addEventListener("scroll", scheduleResearchFocus, { passive: true });
  window.addEventListener("resize", scheduleResearchFocus, { passive: true });
  scheduleResearchFocus();
  window.initPortfolioReveals?.();

  function openProject(project, trigger, fromHistory = false) {
    lastTrigger = trigger;
    const professionalItem = data.professional.find((p) => p.id === project);
    const item = professionalItem ? { ...professionalItem, images: media.find((m) => m.id === project)?.items || media.find((m) => m.items?.[0]?.src.includes(`/work/${project}/`))?.items || [] } : data.projects.find((p) => p.id === project);
    if (!item) return;
    gallery = (item.images || []).map((image, index) => ({ ...image, index }));
    if (project === "technical-development") {
      const groupOrder = [...new Set(gallery.map((image) => image.group || "Selected work"))];
      gallery = groupOrder.flatMap((group) => gallery
        .filter((image) => (image.group || "Selected work") === group)
        .sort((a, b) => String(a.label).localeCompare(String(b.label), undefined, { numeric: true, sensitivity: "base" })));
    }
    if (project === "fragaligence") gallery.unshift({ src: "assets/images/fragaligence/fragaligence-reference-cutout-small.png?v=3", label: "Fragaligence visual development reference", group: "Complete layout" });
    if (project === "textile-surface") {
      const products = new Map();
      gallery.forEach((image) => {
        const key = image.label.split(" / ").slice(0, -1).join(" / ");
        if (!products.has(key)) products.set(key, []);
        products.get(key).push(image);
      });
      gallery = [...products.values()].flatMap((images) =>
        images.sort((a, b) => Number(textileModelView(a)) - Number(textileModelView(b)))
      );
    }
    gallery.forEach((image, index) => { image.index = index; });
    const linkHtml = (item.links || []).map((link) => `<a class="text-action" href="${esc(link.href)}" ${link.external ? 'target="_blank" rel="noopener"' : ""} ${link.download ? "download" : ""}>${esc(link.label)} <span aria-hidden="true">${link.download ? "↓" : "↗"}</span></a>`).join("");
    const projectInfo = project === "fragaligence" ? `<section class="project-info-card project-info-card--fraga" aria-label="Project information"><h3>Project information</h3><dl><div><dt>Discipline</dt><dd>Fashion Design</dd></div><div><dt>Designer</dt><dd>Ashira Fernando</dd></div><div><dt>Tools</dt><dd>Adobe Illustrator / Photoshop / InDesign</dd></div><div class="project-info-skills"><dt>Skills</dt><dd><ul><li>Commercial Awareness and Working with Industry</li><li>Communication</li><li>Creative Problem Solving and Agility</li><li>Curiosity and Risk Taking</li><li>Drive and Motivation</li><li>Emotional Intelligence</li></ul></dd></div></dl></section>` : "";
    const researchNote = project === "fragaligence" ? `<aside class="project-research-note project-research-note--compact"><div><span class="section-kicker">FRAGALIGENCE / THE RESEARCH</span><h3>The science behind my designs</h3></div><p class="project-research-summary">A collection shaped by Kintsugi and fashion psychology, exploring how emotional imperfection can become expressive design.</p><details class="project-research-details"><summary>Read the full research</summary><p>Fragaligence explores the beauty found within emotional imperfection, drawing from the philosophy of Kintsugi, where brokenness is not concealed, but transformed into something meaningful. This concept is supported by my dissertation, <em>The Nodes of Emotion and Fashion: Psychological Influences of Clothing Choices</em>, which investigates the psychological relationship between what we wear and how we feel. Through research into enclothed cognition, colour, fit, style, self-perception and emotional states, the study examines clothing as both an expression of the self and an influence on our psychological experience. Together, the research and collection investigate a central idea: clothing is not simply worn on the body, it becomes part of how we experience, communicate and perceive ourselves.</p></details><div class="science-actions"><a class="text-action" href="assets/reports/nodes-of-emotion.pdf" target="_blank" rel="noopener">View report <span aria-hidden="true">↗</span></a><a class="text-action" href="assets/reports/nodes-of-emotion.pdf" download>Download PDF <span aria-hidden="true">↓</span></a></div></aside>` : "";
    const projectFooter = `<footer class="project-footer"><a href="#contact" data-close-project-contact>Contact Ashira <span aria-hidden="true">↗</span></a><nav class="footer-social" aria-label="Social profiles"><a href="https://www.linkedin.com/in/ashirafernando/" target="_blank" rel="noopener" aria-label="LinkedIn profile"><span class="social-monogram" aria-hidden="true">in</span></a><span class="social-profile" aria-label="Behance profile to be linked"><span class="social-monogram social-behance" aria-hidden="true">Bē</span></span><span class="social-profile" aria-label="Instagram profile to be linked"><span class="social-monogram social-instagram" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="instagram-dot" cx="17.5" cy="6.8" r=".8"/></svg></span></span></nav></footer>`;
        projectContent.innerHTML = `<header class="dialog-project-head${project === "fragaligence" ? " dialog-project-head--fraga" : ""}"><div><span class="section-kicker">${esc(item.category)}</span><h2 id="dialogTitle">${esc(item.title)}</h2></div><p>${esc(item.summary || item.description)}</p>${researchNote}</header>${linkHtml ? `<div class="dialog-links">${linkHtml}</div>` : ""}${projectInfo}${project === "technical-development" ? "" : `<div class="gallery-tools"><span>${gallery.length} images / select a frame to view</span></div>`}<div class="project-gallery project-gallery--${esc(project)}"></div>${projectFooter}`;
    const grid = $(".project-gallery", projectContent);
    const storyStages = [
      ["Inspiration", "Kintsugi, imperfect emotions and the starting point of the collection."],
      ["Concept", "Emotional research translated into an expressive visual direction."],
      ["Emotion studies", "Vulnerability, anxiety, insecurity, resilience, healing and acceptance."],
      ["Design development", "Research, material experiments and ideas brought into form."],
      ["Silhouettes", "Six looks developed from the emotional themes of Fragaligence."],
      ["Process & making", "Toiles, textiles, garment details and the finished collection."]
    ];
    function renderGallery() {
      if (project === "fragaligence") {
        const tile = (image, className = "") => {
          const label = image.label || "Fragaligence artwork";
          const caption = className.includes("fraga-shoot-tile") || className.includes("fraga-board-tile") ? "" : `<span class="gallery-caption">${esc(label)}</span>`;
          return `<button type="button" class="gallery-tile fraga-image-tile ${className}" ${className === "fraga-board-tile" ? "" : "data-reveal"} style="--reveal-index:${image.index % 10}" data-image-index="${image.index}" aria-label="Open ${esc(label)} in image viewer"><span class="gallery-image"><img src="${className === "fraga-board-tile" ? "assets/images/fragaligence/development-board-preview.webp" : esc(image.src)}" alt="${esc(label)}" loading="${className === "fraga-board-tile" ? "eager" : "lazy"}" decoding="async"></span>${caption}</button>`;
        };
        const board = gallery.find((image) => image.group === "Complete layout");
        const portfolioPages = gallery.filter((image) => image.group === "Portfolio pages");
        const stageNav = storyStages.map(([title], index) => `<button type="button" data-fraga-stage-index="${index}" aria-pressed="${index === 0}"><span>${String(index + 1).padStart(2, "0")}</span>${esc(title)}</button>`).join("");
        const stageMarkers = storyStages.map((_, index) => `<span class="fraga-scroll-marker" data-fraga-marker="${index}" style="--marker-position:${[2, 21, 44, 68, 87, 97][index]}%" aria-hidden="true"></span>`).join("");
        const shootGroups = [...new Set(gallery.filter((image) => image.group?.startsWith("Lookbook / ")).map((image) => image.group))];
        const shootPanels = shootGroups.map((group, index) => {
          const photos = gallery.filter((image) => image.group === group);
          const label = group.replace("Lookbook / ", "");
          return `<article class="fraga-shoot-card" data-reveal><div class="fraga-shoot-image">${tile(photos[0], "fraga-shoot-tile")}</div><div class="fraga-shoot-copy"><span class="fraga-index">${String(index + 1).padStart(2, "0")} / 06</span><h4>${esc(label)}</h4><p>${photos.length} final look images</p><button type="button" class="fraga-open-sequence" data-image-index="${photos[0].index}">View this photoshoot <span aria-hidden="true">↗</span></button></div></article>`;
        }).join("");
        grid.innerHTML = `
          <section class="fraga-layout-section">
            <header class="fraga-section-heading fraga-journey-heading"><div class="fraga-journey-heading-copy"><span class="fraga-index">01 / THE CREATIVE JOURNEY</span><p><strong>What if broken is beautiful?</strong></p></div></header>
            <div class="fraga-editorial-layout">
              <div class="fraga-editorial-art">${tile(board, "fraga-board-tile")}${stageMarkers}</div>
              <aside class="fraga-content-switch" aria-live="polite" aria-atomic="true">
                <span class="fraga-index">A COLLECTION IN SIX CHAPTERS</span>
                <span class="fraga-switch-number" data-fraga-switch-number>01 / 06</span>
                <h4 data-fraga-switch-title>Inspiration</h4>
                <p data-fraga-switch-copy>Kintsugi, imperfect emotions and the starting point of the collection.</p>
                <div class="fraga-switch-progress" aria-hidden="true"><span data-fraga-switch-progress></span></div>
                <nav class="fraga-switch-nav" aria-label="Fragaligence chapters">${stageNav}</nav>
              </aside>
            </div>
            <p class="fraga-board-note">Scroll through the reference to follow the collection journey. Select a chapter to move directly to it.</p>
          </section>
          <details class="fraga-pages-archive">
            <summary><span><small>COLLECTION DEVELOPMENT</small><strong>Open the individual portfolio boards</strong></span><span class="fraga-archive-count">${portfolioPages.length} boards&nbsp; +</span></summary>
            <div class="fraga-page-grid">${portfolioPages.map((image) => tile(image, "fraga-page-tile")).join("")}</div>
          </details>
          <section class="fraga-shoot-section" aria-labelledby="fragaShootTitle">
            <header class="fraga-section-heading"><span>03 / FINAL LOOKS</span><div><h3 id="fragaShootTitle">Styled photoshoot</h3><p>Six emotional chapters, shown through the finished garments and collection styling.</p></div></header>
            <div class="fraga-shoot-grid">${shootPanels}</div>
          </section>`;
        return;
      }
      const groups = [...new Set(gallery.map((image) => image.group || "Selected work"))];
      const textile = project === "textile-surface";
      const graphics = project === "visual-communication";
      grid.innerHTML = groups.map((group) => {
        const items = gallery.map((image, index) => ({ ...image, index })).filter((image) => (image.group || "Selected work") === group);
        if (project === "technical-development") items.sort((a, b) => String(a.label).localeCompare(String(b.label), undefined, { numeric: true, sensitivity: "base" }));
        const slug = groupSlug(group);
        const styleSections = ["garment-design", "textile-surface"].includes(project) && ["Denims & Hypertwills", "Modest wear", "Streetwear", "Appliques", "Embroidery", "Textile Repeat Patterns", "Surface Prints"].includes(group);
        const styleKey = (image) => {
          const parts = String(image.label || "").split(" / ").map((part) => part.trim()).filter(Boolean);
          if (parts[0] === group) parts.shift();
          if (project === "textile-surface" && group === "Appliques") {
            const path = parts.join(" / ").toLowerCase();
            if (path.includes("jacket applique")) return "Jacket appliqué styles";
            if (path.includes("wide leg")) return "Wide-leg heart appliqué";
            if (path.includes("rinse wash")) return "Rinse-wash bootcut appliqués";
            return "Dark and medium-wash heart appliqués";
          }
          if (parts.length < 2) return parts[0] || "Selected style";
          return parts.length > 2 ? parts.slice(0, -1).join(" / ") : parts[0];
        };
        const masonryRotations = [0];
        const renderTile = (image, localIndex = 0) => {
          const label = image.label || image.src.split("/").pop().replace(/\.[^.]+$/, "");
          const tileSrc = project === "technical-development" && image.src.includes("assets/work/technical-development/") && !image.src.includes("source-pdf-pages/") && image.src.toLowerCase().endsWith(".jpg")
            ? image.src.replace("assets/work/technical-development/", "assets/work/technical-development/cutouts/").replace(/\.jpg$/i, ".png")
            : image.src;
          const caption = project === "garment-design" ? label.split(" / ").at(-1) : project === "technical-development"
            ? ""
            : (["garment-design", "textile-surface", "visual-communication"].includes(project) ? label.replace(`${group} / `, "") : label);
          const modifiers = [];
          if (project === "geometry" && image.index === 0) modifiers.push("gallery-tile--lead");
          if (project === "geometry" && image.index === gallery.length - 1) modifiers.push("gallery-tile--final");
          if (project === "neuromagination" && image.index < 13) modifiers.push("gallery-tile--development");
          if (project === "neuromagination" && image.index >= 13) modifiers.push("gallery-tile--look");
          if (project === "neuromagination" && image.index === 8) modifiers.push("gallery-tile--lineup");
          if (project === "fragaligence" && group === "Portfolio pages") modifiers.push("gallery-tile--portfolio-page");
          if (project === "technical-development" && image.src.includes("source-pdf-pages/")) modifiers.push("gallery-tile--source-pdf");
          if (project === "garment-design") modifiers.push("apparel-product-tile");
          const neutralBackdrop = textile || project === "technical-development" || (graphics && group === "other Technical CADs");
          const imageClasses = [
            window.APPAREL_WHITE_BACKDROPS?.has(image.src) ? "apparel-white-backdrop" : "",
            neutralBackdrop ? "neutral-backdrop-candidate" : ""
          ].filter(Boolean).join(" ");
          const imageClass = imageClasses ? ` class="${imageClasses}"` : "";
          const loading = image.index < (project === "geometry" || project === "neuromagination" ? 3 : 2) ? "eager" : "lazy";
          const inlineStyle = project === "technical-development"
            ? `--reveal-index:${localIndex % 18};--masonry-rotate:${masonryRotations[localIndex % masonryRotations.length]}deg`
            : `--reveal-index:${image.index % 12}`;
          const aspectAttribute = image.aspectRatio ? ` data-aspect-ratio="${Number(image.aspectRatio)}"` : "";
          const photo = `<img${imageClass} src="${esc(tileSrc)}" alt="${esc(label)}"${aspectAttribute} loading="${loading}" decoding="async"${image.index === 0 ? ' fetchpriority="high"' : ""}>`;
          const art = group === "Pure Xpressions campaign"
            ? `<picture><source media="${campaignMedia}" srcset="${campaignLandscape}">${photo}</picture>`
            : photo;
          const tile = `<button type="button" class="gallery-tile ${modifiers.join(" ")}" data-reveal style="${inlineStyle}" data-image-index="${image.index}" aria-haspopup="dialog" aria-label="View ${esc(label)}"><span class="gallery-image">${art}</span>${caption && !graphics ? `<span class="gallery-caption">${esc(caption)}</span>` : ""}</button>`;
          if (!graphics) return tile;
          const parts = label.split(" / ").filter(Boolean);
          const title = parts.at(-1) || group;
          const context = parts.slice(1, -1).join(" · ");
          const topic = groupDescriptions[group] ? `${group} · ${groupDescriptions[group]}` : group;
          return `<article class="graphic-stack-card"><div class="graphic-stack-topic">${esc(group)}</div><div class="graphic-stack-caption"><h4>${esc(title)}</h4><p>${esc(context ? `${context} · ${topic}` : topic)}</p></div>${tile}</article>`;
        };
        const styles = [...new Set(items.map(styleKey))];
        if (project === "textile-surface" && group === "Appliques") {
          const order = ["Jacket appliqué styles", "Wide-leg heart appliqué", "Rinse-wash bootcut appliqués", "Dark and medium-wash heart appliqués"];
          styles.sort((a, b) => order.indexOf(a) - order.indexOf(b));
        }
        const tiles = styleSections
          ? styles.map((style) => {
              const styleItems = items.filter((image) => styleKey(image) === style);
              const note = project === "garment-design" ? window.APPAREL_STYLE_NOTES?.[groupSlug(`${group} / ${style}`)] : null;
              const title = note?.title || style;
              return `<section class="gallery-style" data-style="${esc(groupSlug(style))}"${project === "garment-design" ? " data-reveal" : ""}><h4>${esc(title)}</h4>${note ? `<p class="apparel-style-note">${esc(note.features)}</p>` : ""}<div class="gallery-style-grid">${styleItems.map(renderTile).join("")}</div></section>`;
            }).join("")
          : items.map(renderTile).join("");
        const description = groupDescriptions[group];
        const heading = project === "technical-development" && group === "Pants" ? "Jeans and Pants CAD Drawings" : group;
        return `<section class="gallery-section gallery-section--${slug}"><header class="gallery-section-head" data-reveal><span>${String(groups.indexOf(group) + 1).padStart(2, "0")} / ${String(groups.length).padStart(2, "0")}</span><div><h3>${esc(heading)}</h3>${description ? `<p>${esc(description)}</p>` : ""}</div></header>${textile ? '<div class="textile-rail-window">' : ""}<div class="gallery-section-grid ${styleSections ? "gallery-section-grid--styles" : ""}${textile ? " textile-rail" : ""}">${tiles}</div>${textile ? "</div>" : ""}</section>`;
      }).join("");
    }
    function initFragaContentSwitch() {
      stopFragaContentSwitch();
      stopFragaContentSwitch = () => {};
      if (project !== "fragaligence") return;
      const markers = [...grid.querySelectorAll("[data-fraga-marker]")];
      const navButtons = [...grid.querySelectorAll("[data-fraga-stage-index]")];
      const title = $(`[data-fraga-switch-title]`, grid);
      const copy = $(`[data-fraga-switch-copy]`, grid);
      const number = $(`[data-fraga-switch-number]`, grid);
      const progress = $(`[data-fraga-switch-progress]`, grid);
      const switchCard = $(".fraga-content-switch", grid);
      if (!markers.length || !switchCard) return;
      let activeIndex = -1;
      let chapterLine = innerHeight / 2;
      const activate = (index) => {
        if (index === activeIndex) return;
        activeIndex = index;
        const [nextTitle, nextCopy] = storyStages[index];
        title.textContent = nextTitle;
        copy.textContent = nextCopy;
        number.textContent = `${String(index + 1).padStart(2, "0")} / ${String(storyStages.length).padStart(2, "0")}`;
        progress.style.width = `${((index + 1) / storyStages.length) * 100}%`;
        navButtons.forEach((button, buttonIndex) => button.setAttribute("aria-pressed", String(buttonIndex === index)));
        switchCard.classList.remove("is-updating");
        requestAnimationFrame(() => switchCard.classList.add("is-updating"));
      };
      const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
      const mobileLayout = matchMedia("(max-width: 760px)");
      const updateObserver = () => {
        fragaStageObserver?.disconnect();
        const viewportHeight = Math.max(1, projectDialog.clientHeight || innerHeight);
        if (mobileLayout.matches) {
          const panelHeight = switchCard.getBoundingClientRect().height;
          const stickyTop = Number.parseFloat(getComputedStyle(switchCard).top) || 64;
          const panelBottom = Math.min(viewportHeight - 52, stickyTop + panelHeight);
          chapterLine = Math.round(Math.min(viewportHeight - 28, Math.max(panelBottom + 16, panelBottom + (viewportHeight - panelBottom) * 0.52)));
        } else {
          chapterLine = Math.round(viewportHeight * 0.5);
        }
        const band = Math.min(20, Math.max(4, Math.round(viewportHeight * 0.018)));
        const topInset = Math.max(0, chapterLine - band);
        const bottomInset = Math.max(0, viewportHeight - chapterLine - band);
        fragaStageObserver = new IntersectionObserver((entries) => {
          const current = entries.filter((entry) => entry.isIntersecting).sort((a, b) => Math.abs(a.boundingClientRect.top + a.boundingClientRect.height / 2 - chapterLine) - Math.abs(b.boundingClientRect.top + b.boundingClientRect.height / 2 - chapterLine))[0];
          if (current) activate(Number(current.target.dataset.fragaMarker));
        }, { root: projectDialog, rootMargin: `-${topInset}px 0px -${bottomInset}px 0px`, threshold: 0 });
        markers.forEach((marker) => fragaStageObserver.observe(marker));
      };
      const onLayoutChange = () => requestAnimationFrame(updateObserver);
      navButtons.forEach((button) => button.addEventListener("click", () => {
        const marker = markers[Number(button.dataset.fragaStageIndex)];
        if (!marker) return;
        const destination = projectDialog.scrollTop + marker.getBoundingClientRect().top - chapterLine;
        projectDialog.scrollTo({ top: destination, behavior: reducedMotion.matches ? "auto" : "smooth" });
      }));
      mobileLayout.addEventListener("change", onLayoutChange);
      window.addEventListener("resize", onLayoutChange, { passive: true });
      updateObserver();
      stopFragaContentSwitch = () => {
        fragaStageObserver?.disconnect();
        mobileLayout.removeEventListener("change", onLayoutChange);
        window.removeEventListener("resize", onLayoutChange);
      };
    }
    renderGallery();
    if (project === "visual-communication") {
      const stack = document.createElement("div");
      stack.className = "graphic-card-stack";
      grid.querySelectorAll(".gallery-section").forEach(section => {
        const cards = section.querySelectorAll(".graphic-stack-card");
        cards[0]?.prepend(section.querySelector(".gallery-section-head"));
        cards.forEach(card => stack.append(card));
      });
      grid.replaceChildren(stack);
    }
    projectDialog.dataset.project = project;
    const closeProject = $("[data-close-project]", projectDialog);
    const returnLabel = data.professional.some((item) => item.id === project) ? "Back to professional work" : "Back to academic works";
    closeProject.setAttribute("aria-label", returnLabel);
    closeProject.lastChild.textContent = " " + returnLabel;
    projectDialog.scrollTop = 0;
    projectDialog.showModal();
    document.body.classList.add("dialog-open");
    window.initPortfolioReveals?.();
    initFragaContentSwitch();
    if (project === "textile-surface") stopTextileMotion = initTextileMotion();
    projectHistoryEntry = true;
    if (!fromHistory) history.pushState({ ...history.state, portfolioOverlay: "project", project }, "", location.href);
  }
  function initTextileMotion() {
    const gallery = projectContent.querySelector(".project-gallery");
    const sections = [...gallery.querySelectorAll(".gallery-section")];
    const slides = [];
    for (const section of sections) {
      const heading = section.querySelector("h3").textContent;
      const description = section.querySelector(".gallery-section-head p")?.textContent || "";
      for (const tile of section.querySelectorAll(".gallery-tile")) slides.push({tile, heading, description, ratio:Number(tile.querySelector("img")?.dataset.aspectRatio) || 1});
    }
    if (!slides.length) return () => {};
    gallery.innerHTML = `<div class="textile-story"><div class="textile-stage">
      <header><h3></h3><p></p></header><div class="textile-window"><div class="textile-track"></div></div>
      <div class="textile-controls"><button type="button" aria-label="Previous textile image">‹</button><span></span><button type="button" aria-label="Next textile image">›</button></div>
      </div></div>`;
    const story = gallery.firstElementChild;
    const stage = story.firstElementChild;
    const track = stage.querySelector(".textile-track");
    const [previous, next] = stage.querySelectorAll(".textile-controls button");
    slides.forEach(({tile}) => {tile.removeAttribute("data-reveal");track.append(tile);});
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const windowEl = stage.querySelector(".textile-window");
    let active = -1;
    let frame = 0;
    let resizeTimer = 0;
    let travel = 0;
    let slideOffsets = [];
    let storyStart = 0;
    let stickyOffset = 64;

    const setActive = (index) => {
      if (index === active) return;
      active = index;
      const heading = stage.querySelector("h3");
      if (window.setPortfolioHeadingText) window.setPortfolioHeadingText(heading, slides[index].heading);
      else heading.textContent = slides[index].heading;
      stage.querySelector("header p").textContent = slides[index].description;
      stage.querySelector(".textile-controls span").textContent = (index + 1) + " / " + slides.length;
      slides.forEach(({tile}, i) => { tile.inert = i !== index; });
      previous.disabled = index === 0;
      next.disabled = index === slides.length - 1;
    };

    const layout = () => {
      stickyOffset = Number.parseFloat(getComputedStyle(stage).top) || 64;
      const viewportWidth = Math.max(1, windowEl.clientWidth);
      const imageHeight = Math.max(120, windowEl.clientHeight - 36);
      const gap = Math.max(12, Math.min(20, viewportWidth * .02));
      let cursor = 0;
      slideOffsets = [];
      const slideWidths = [];
      track.style.gap = gap + "px";
      slides.forEach(({tile, ratio}) => {
        const slideWidth = Math.max(Math.min(140, viewportWidth), Math.min(ratio * imageHeight, viewportWidth, 940));
        tile.style.flex = "0 0 " + slideWidth + "px";
        tile.style.width = slideWidth + "px";
        slideOffsets.push(cursor);
        slideWidths.push(slideWidth);
        cursor += slideWidth + gap;
      });
      const contentWidth = Math.max(0, cursor - gap);
      const leadingSpace = Math.max(0, (viewportWidth - slideWidths[0]) / 2);
      const trailingSpace = Math.max(0, (viewportWidth - slideWidths.at(-1)) / 2);
      slideOffsets = slideOffsets.map((offset, index) => Math.max(0, leadingSpace + offset - (viewportWidth - slideWidths[index]) / 2));
      track.style.boxSizing = "content-box";
      track.style.paddingInline = leadingSpace + "px " + trailingSpace + "px";
      track.style.width = contentWidth + "px";
      travel = Math.max(0, contentWidth + leadingSpace + trailingSpace - viewportWidth);
      slideOffsets = slideOffsets.map(offset => Math.min(travel, offset));
      story.style.height = (stage.offsetHeight + travel) + "px";
      storyStart = projectDialog.scrollTop + story.getBoundingClientRect().top - projectDialog.getBoundingClientRect().top;
    };

    const paint = () => {
      frame = 0;
      const start = storyStart - stickyOffset;
      const distance = Math.max(0, Math.min(travel, projectDialog.scrollTop - start));
      track.style.transform = "translate3d(" + (-distance) + "px,0,0)";
      let index = 0;
      for (let i = 1; i < slideOffsets.length; i++) {
        if (distance < (slideOffsets[i - 1] + slideOffsets[i]) / 2) break;
        index = i;
      }
      setActive(index);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const resize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => { layout(); schedule(); }, 120);
    };
    const go = (index) => {
      const target = Math.max(0, Math.min(slides.length - 1, index));
      const destination = storyStart - stickyOffset + slideOffsets[target];
      projectDialog.scrollTo({top: destination, behavior: reduced.matches ? "auto" : "smooth"});
    };

    previous.onclick = () => go(active - 1);
    next.onclick = () => go(active + 1);
    layout();
    setActive(0);
    track.style.transform = "translate3d(0,0,0)";
    projectDialog.addEventListener("scroll", schedule, {passive:true});
    window.addEventListener("resize", resize, {passive:true});
    schedule();
    return () => {
      clearTimeout(resizeTimer);
      cancelAnimationFrame(frame);
      projectDialog.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      previous.onclick = null;
      next.onclick = null;
    };
  }
  function closeDialog(dialog) {
    if (dialog.open) dialog.close();
  }
  function dismissProject() {
    if (!projectDialog.open) return;
    if (projectHistoryEntry) history.back();
    else closeDialog(projectDialog);
  }
  function dismissLightbox() {
    if (!lightbox.open) return;
    if (lightboxHistoryEntry) history.back();
    else closeDialog(lightbox);
  }
  const apparelCutouts = new Map();

  function createApparelCutout(image, knownWhiteBackdrop) {
    const canvas = document.createElement("canvas");
    canvas.width = Math.min(96, image.naturalWidth);
    canvas.height = Math.min(96, image.naturalHeight);
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return null;
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    let { width, height } = canvas;
    let pixels = context.getImageData(0, 0, width, height).data;
    const isWhite = (offset, minimum) => {
      const low = Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
      const high = Math.max(pixels[offset], pixels[offset + 1], pixels[offset + 2]);
      return pixels[offset + 3] === 255 && low >= minimum && high - low <= 14;
    };
    const neutralBorder = [];
    let white = 0;
    for (let step = 0; step < 32; step++) {
        const x = Math.round(step * (width - 1) / 31);
        const y = Math.round(step * (height - 1) / 31);
        for (const index of [x, (height - 1) * width + x, y * width, y * width + width - 1]) {
          const offset = index * 4;
          if (isWhite(offset, 241)) white++;
          if (isWhite(offset, 225)) neutralBorder.push(Math.min(pixels[offset], pixels[offset + 1], pixels[offset + 2]));
        }
      }
    if (!knownWhiteBackdrop && white < 116) return null;
    neutralBorder.sort((a, b) => a - b);
    const median = neutralBorder[Math.floor(neutralBorder.length / 2)] ?? 250;
    const backgroundFloor = Math.max(225, Math.min(242, median - 12));

    canvas.width = width = image.naturalWidth;
    canvas.height = height = image.naturalHeight;
    context.drawImage(image, 0, 0);
    const frame = context.getImageData(0, 0, width, height);
    pixels = frame.data;
    // Flood from the perimeter so highlights enclosed by the garment stay intact.
    const pending = new Uint32Array(width * height);
    let read = 0;
    let write = 0;
    function visit(index) {
      if (!isWhite(index * 4, backgroundFloor)) return;
      pixels[index * 4 + 3] = 0;
      pending[write++] = index;
    }
    for (let x = 0; x < width; x++) {
      visit(x);
      visit((height - 1) * width + x);
    }
    for (let y = 0; y < height; y++) {
      visit(y * width);
      visit(y * width + width - 1);
    }
    while (read < write) {
      const index = pending[read++];
      const x = index % width;
      if (x > 0) visit(index - 1);
      if (x < width - 1) visit(index + 1);
      if (index >= width) visit(index - width);
      if (index < width * (height - 1)) visit(index + width);
    }
    if (!write) return null;
    context.putImageData(frame, 0, 0);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob ? URL.createObjectURL(blob) : null), "image/webp", .94);
    });
  }

  async function prepareApparelImage(image) {
    if (!image.naturalWidth || image.src.startsWith("blob:")) return;
    const source = image.src;
    try {
      if (!apparelCutouts.has(source)) {
        const pocketSample = /textile-surface\/embroidery-pocket-embroideries-closeup-sample\.jpg$/.test(source);
        apparelCutouts.set(source, createApparelCutout(image, pocketSample || image.classList.contains("apparel-white-backdrop")));
      }
      const cutout = await apparelCutouts.get(source);
      if (cutout && image.src === source && image.isConnected) {
        image.classList.remove("apparel-white-backdrop");
        image.src = cutout;
      }
    } catch {
      // File previews may restrict canvas access. Use the original image and CSS fallback.
    }
  }
  projectContent.addEventListener("load", (event) => {
    if (event.target.matches?.(".apparel-product-tile img, img.neutral-backdrop-candidate")) prepareApparelImage(event.target);
  }, true);

  function showImage(index, fromHistory = false) {
    if (!gallery.length) return;
    const requestedIndex = Number.isFinite(Number(index)) ? Number(index) : 0;
    activeIndex = (requestedIndex + gallery.length) % gallery.length;
    const image = gallery[activeIndex];
    const project = projectDialog.dataset.project;
    lightbox.dataset.project = project;
    const lightboxSrc = image.group === "Pure Xpressions campaign" && matchMedia(campaignMedia).matches
      ? campaignLandscape
      : project === "technical-development" && image.src.includes("assets/work/technical-development/") && !image.src.includes("source-pdf-pages/") && image.src.toLowerCase().endsWith(".jpg")
      ? image.src.replace("assets/work/technical-development/", "assets/work/technical-development/cutouts/").replace(/\.jpg$/i, ".png")
      : image.src;
    const lightboxImage = $("#lightboxImage");
    setImageZoom(false);
    lightboxImage.classList.remove("is-changing");
    lightboxImage.alt = image.label;
    lightboxImage.classList.toggle("lightbox-image--technical", project === "technical-development" && image.src.includes("source-pdf-pages/"));
    lightboxImage.onerror = lightboxSrc !== image.src ? () => {
      lightboxImage.onerror = null;
      lightboxImage.src = image.src;
    } : null;
    lightboxImage.classList.toggle("apparel-white-backdrop", Boolean(window.APPAREL_WHITE_BACKDROPS?.has(image.src)));
    const neutralBackdrop = project === "textile-surface" || (project === "visual-communication" && image.group === "other Technical CADs");
    lightbox.classList.toggle("lightbox--neutral-art", neutralBackdrop);
    lightboxImage.onload = project === "garment-design" || project === "technical-development" || neutralBackdrop ? () => prepareApparelImage(lightboxImage) : null;
    lightboxImage.src = lightboxSrc;
    requestAnimationFrame(() => {
      lightboxImage.classList.add("is-changing");
      window.setTimeout(() => lightboxImage.classList.remove("is-changing"), 190);
    });
    $("#lightboxCaption").textContent = image.label;
    $("#lightboxCount").textContent = `${String(activeIndex + 1).padStart(2, "0")} / ${String(gallery.length).padStart(2, "0")}`;
    if (!lightbox.open) {
      try {
        lightbox.showModal();
      } catch (error) {
        // A stale top-layer dialog state should never make an image appear
        // unclickable; the open attribute is a safe visual fallback.
        lightbox.setAttribute("open", "");
      }
      lightboxHistoryEntry = true;
      if (!fromHistory) history.pushState({ ...history.state, portfolioOverlay: "lightbox", project: projectDialog.open ? projectDialog.dataset.project : undefined, imageIndex: activeIndex }, "", location.href);
    } else if (lightboxHistoryEntry && history.state?.portfolioOverlay === "lightbox") {
      history.replaceState({ ...history.state, imageIndex: activeIndex }, "", location.href);
    }
  }
  featured.addEventListener("click", (event) => { const card = event.target.closest("[data-project]"); if (card) openProject(card.dataset.project, card); });
  professional.addEventListener("click", (event) => { const card = event.target.closest("[data-professional]"); if (card) openProject(card.dataset.professional, card); });
  projectContent.addEventListener("click", (event) => {
    const tile = event.target instanceof Element ? event.target.closest("button[data-image-index]") : null;
    if (!tile || !projectContent.contains(tile)) return;
    event.preventDefault();
    showImage(Number(tile.dataset.imageIndex));
  }, true);
  projectContent.addEventListener("click", (event) => { if (event.target.closest("[data-close-project-contact]")) { event.preventDefault(); contactAfterProjectClose = true; dismissProject(); } });
  $("[data-close-project]").addEventListener("click", dismissProject);
  projectDialog.addEventListener("cancel", (event) => { event.preventDefault(); dismissProject(); });
  projectDialog.addEventListener("click", (event) => { if (event.target === projectDialog) dismissProject(); });
  projectDialog.addEventListener("close", () => {
    stopFragaContentSwitch();
    stopFragaContentSwitch = () => {};
    stopTextileMotion();
    stopTextileMotion = () => {};
    projectHistoryEntry = false;
    document.body.classList.remove("dialog-open");
    if (contactAfterProjectClose) {
      contactAfterProjectClose = false;
      navigatePageView("contact", true);
    } else lastTrigger?.focus();
  });
  $("[data-close-lightbox]").addEventListener("click", dismissLightbox);
  lightbox.addEventListener("cancel", (event) => { event.preventDefault(); dismissLightbox(); });
  $(".lightbox-prev").addEventListener("click", () => showImage(activeIndex - 1));
  $(".lightbox-next").addEventListener("click", () => showImage(activeIndex + 1));
  function setImageZoom(zoomed) {
    const image = $("#lightboxImage");
    const control = $("#lightboxZoom");
    if (zoomed) {
      const width = Math.max(image.clientWidth * 1.5, Math.min(1800, image.naturalWidth));
      image.style.setProperty("--lightbox-zoom-width", `${width}px`);
    }
    image.classList.toggle("is-zoomed", zoomed);
    control.setAttribute("aria-pressed", String(zoomed));
    image.parentElement.scrollTo(0, 0);
  }
  function toggleImageZoom() {
    setImageZoom(!$("#lightboxImage").classList.contains("is-zoomed"));
  }
  $("#lightboxZoom").addEventListener("click", toggleImageZoom);
  $("#lightboxImage").addEventListener("click", toggleImageZoom);
  let lightboxTouchX = null;
  lightbox.addEventListener("touchstart", (event) => { lightboxTouchX = event.touches[0]?.clientX ?? null; }, { passive: true });
  lightbox.addEventListener("touchend", (event) => {
    if (lightboxTouchX === null) return;
    const endX = event.changedTouches[0]?.clientX ?? lightboxTouchX;
    const delta = endX - lightboxTouchX;
    lightboxTouchX = null;
    if (Math.abs(delta) > 48 && !$("#lightboxImage").classList.contains("is-zoomed")) showImage(activeIndex + (delta < 0 ? 1 : -1));
  }, { passive: true });
  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) dismissLightbox(); });
  lightbox.addEventListener("close", () => { lightboxHistoryEntry = false; });
  window.addEventListener("popstate", (event) => {
    const restoredView = event.state?.portfolioView || viewFromHash();
    if (restoredView !== activePageView) restorePageView(restoredView, { remember: true, restoreScroll: true });
    else if (!event.state?.portfolioOverlay && !projectDialog.open) {
      updateWorkFilters(location.hash.slice(1));
      window.initPortfolioReveals?.();
      if (activePageView === "research") scheduleResearchFocus();
      initWorksSprings();
    }
    const overlay = event.state?.portfolioOverlay;
    if (lightbox.open && overlay !== "lightbox") {
      lightboxHistoryEntry = false;
      closeDialog(lightbox);
    }
    if (projectDialog.open && overlay !== "project" && overlay !== "lightbox") {
      projectHistoryEntry = false;
      closeDialog(projectDialog);
      return;
    }
    if (!projectDialog.open && (overlay === "project" || overlay === "lightbox")) {
      const trigger = document.querySelector(`[data-project="${CSS.escape(event.state.project)}"], [data-professional="${CSS.escape(event.state.project)}"]`);
      if (trigger) openProject(event.state.project, trigger, true);
    }
    if (projectDialog.open && !lightbox.open && overlay === "lightbox") {
      lightboxHistoryEntry = false;
      showImage(Number(event.state.imageIndex) || 0, true);
    }
  });
  lightbox.addEventListener("keydown", (event) => { if (event.key === "ArrowRight") showImage(activeIndex + 1); if (event.key === "ArrowLeft") showImage(activeIndex - 1); });
  const menuButton = $(".menu-toggle");
  const nav = $("#siteNav");
  const navLinks = [...nav.querySelectorAll("a[href^='#']")];
  const pageViews = new Map([...document.querySelectorAll("[data-page-view]")].map((view) => [view.dataset.pageView, view]));
  const viewHashes = { home: "top", academic: "work", professional: "practice", research: "research", about: "about", contact: "contact" };
  const academicFilters = [
    ["work", "All"], ["work-creative", "Creative and Design Projects"], ["work-studies", "Research and Academic Studies"]
  ];
  const researchCategories = [
    { hash: "research-art", label: "Art and Visual Culture Research", category: "Art & visual culture" },
    { hash: "research-branding", label: "Branding and Marketing Research", category: "Branding & marketing research" },
    { hash: "research-fashion", label: "Fashion and Design Research", category: "Fashion & design research" }
  ];
  const professionalFilters = [
    ["practice", "All"],
    ["practice-technical-development", "Apparel CAD and Technical Development"],
    ["practice-garment-design", "Apparel Design"],
    ["practice-visual-communication", "Graphic Design and Visual Communication"],
    ["practice-textile-surface", "Textile and Surface Design"]
  ];
  const researchFilters = [["research", "All"], ...researchCategories.map(({ hash, label }) => [hash, label])];
  const workFilterGroups = [
    [$("#academicFilters"), academicFilters, "academic"],
    [$("#professionalFilters"), professionalFilters, "professional"],
    [$("#researchFilters"), researchFilters, "research"]
  ];
  const filterRoutes = new Map();
  workFilterGroups.forEach(([container, filters, view]) => {
    container.innerHTML = filters.map(([hash, label]) => {
      filterRoutes.set(hash, view);
      return `<a href="#${hash}" data-view-target="${view}">${esc(label)}</a>`;
    }).join("");
  });
  $("#researchCategoryCards").innerHTML = researchCategories.map(({ hash, label, category }) => {
    const reports = archiveReports.filter((report) => report.category === category);
    return `<a class="work-card work-card--reference-cover" href="#${hash}" data-view-target="research" data-reveal>
      <span class="work-card-visual"><img src="${esc(reports[0].cover)}" alt="" loading="lazy"></span>
      <h4>${esc(label)}</h4><p>${reports.length} ${reports.length === 1 ? "report" : "reports"}</p>
    </a>`;
  }).join("");

  function updateWorkFilters(hash) {
    workFilterGroups.forEach(([container, filters]) => {
      const selected = filters.some(([key]) => key === hash) ? hash : filters[0][0];
      container.querySelectorAll("a").forEach((link) => {
        if (link.hash === `#${selected}`) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    });
    $("#creativeProjects").hidden = hash === "work-studies";
    $("#academicResearchCategories").hidden = hash === "work-creative";
    const professionalId = hash.startsWith("practice-") ? hash.slice("practice-".length) : "";
    professional.querySelectorAll("[data-professional]").forEach((card) => {
      card.hidden = Boolean(professionalId && card.dataset.professional !== professionalId);
    });
    const category = researchCategories.find((entry) => entry.hash === hash);
    researchItems.forEach((item) => {
      item.hidden = Boolean(category && item.dataset.researchCategory !== category.category);
    });
    researchTotal.textContent = String(researchItems.filter((item) => !item.hidden).length).padStart(2, "0");
    activeResearch = null;
    document.querySelectorAll(".work-index").forEach((index) => {
      const cards = [...index.querySelectorAll(".work-card, .practice-card")]
        .filter((card) => !card.closest("[hidden]"));
      index.querySelector(".work-filters").style.setProperty("--index-rows", String(Math.max(1, Math.ceil(cards.length / 2))));
      cards.forEach((card, position) => {
        card.toggleAttribute("data-index-offset", position % 2 === 1);
        card.style.setProperty("--card-column", position % 2 ? "3" : "1");
        card.style.setProperty("--card-row", String(Math.floor(position / 2) + 1));
      });
    });
  }
  const hashViews = Object.fromEntries(Object.entries(viewHashes).map(([view, hash]) => [hash, view]));
  const siteFooter = $(".site-footer");
  let activePageView = "home";
  const viewScrollPositions = new Map();
  const homeNavSections = [
    ["top", "#top"], ["practice", "#practice"], ["work", "#work"],
    ["research", "#work"], ["about", "#about"], ["contact", "#contact"]
  ].map(([id, href]) => ({ section: document.getElementById(id), link: navLinks.find((item) => item.getAttribute("href") === href) })).filter(({ section, link }) => section && link);
  let navFrame = 0;
  const viewFromHash = () => filterRoutes.get(location.hash.slice(1)) || hashViews[location.hash.slice(1)] || "home";
  const updateActiveNav = () => {
    const activeHref = activePageView === "home" ? null : activePageView === "academic" || activePageView === "research" ? "#work" : activePageView === "professional" ? "#practice" : activePageView === "about" ? "#about" : "#contact";
    const scrolled = activePageView === "home" ? homeNavSections.filter(({ section }) => section.getBoundingClientRect().top <= window.innerHeight * 0.4).at(-1)?.link : null;
    const active = scrolled || navLinks.find((link) => link.getAttribute("href") === (activeHref || "#top"));
    navLinks.forEach((link) => {
      if (link === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  function restorePageView(view = "home", { remember = false, restoreScroll = false } = {}) {
    if (remember && activePageView !== view) viewScrollPositions.set(activePageView, window.scrollY);
    activePageView = pageViews.has(view) ? view : "home";
    pageViews.forEach((element, key) => {
      element.hidden = activePageView === "home" ? key === "research" : key !== activePageView;
    });
    siteFooter.hidden = false;
    document.body.dataset.pageView = activePageView;
    updateActiveNav();
    updateWorkFilters(location.hash.slice(1));
    window.scrollTo({ top: restoreScroll ? viewScrollPositions.get(activePageView) || 0 : 0, behavior: "instant" });
    window.initPortfolioReveals?.();
    if (activePageView === "research") requestAnimationFrame(scheduleResearchFocus);
    initWorksSprings();
  }
  const navigationMotion = {
    academic: [".work-index", 12, 0],
    professional: [".work-index", 12, 0],
    research: [".research-layout", 10, 0],
    about: [".about-copy", 0, -16],
    contact: [".contact-inner", 20, 0]
  };
  const navigationSpringControls = new WeakMap();
  function animateNavigation(view, filterChange) {
    if (view === "home") return;
    const root = pageViews.get(view);
    const [selector, y, x] = navigationMotion[view] || [".work-index", 12, 0];
    const targets = filterChange
      ? [root.querySelector('.work-filters a[aria-current="page"]')].filter(Boolean)
      : [$(selector, root)].filter(Boolean);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const motion = window.Motion;
    targets.forEach((target, index) => {
      navigationSpringControls.get(target)?.stop();
      if (!reduced && motion?.animate) {
        const offsetY = filterChange ? 8 : y;
        const properties = {opacity:[.001,1], y:[offsetY,0], ...(x ? {x:[x,0]} : {}), ...(view === "contact" ? {scale:[.99,1]} : {})};
        navigationSpringControls.set(target, motion.animate(target, properties, {type:"spring", stiffness:150, damping:30, delay:Math.min(index*.045,.18)}));
      } else {
        const fade = target.animate([{opacity:.35},{opacity:1}], {duration:220, delay:Math.min(index*20,80), easing:"ease-out", fill:"both"});
        fade.id = "portfolio-navigation";
      }
    });
  }
  const worksMotionSetup = new WeakSet();
  const worksMotionQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const worksHoverQuery = matchMedia("(hover: hover) and (pointer: fine)");

  function initWorksSprings() {
    const motion = window.Motion;
    if (!motion?.animate || !motion.inView) return;
    const viewport = { amount: "some", margin: "0px 0px -80px 0px" };
    const spring = (stiffness, damping, delay = 0) => ({ type: "spring", stiffness, damping, delay });
    const enter = (element, y, transition) => motion.animate(element, { opacity: [.001, 1], y: [y, 0] }, transition);
    const animateTabs = (element) => {
      element.classList.add("works-motion-tabs");
      const fade = () => element.animate([{opacity:.2},{opacity:1}], {duration:220, fill:"both", easing:"ease-out"});
      if (worksMotionQuery.matches) { if (worksMotionSetup.has(element)) fade(); else worksMotionSetup.add(element); return; }
      if (!element.getClientRects().length) {
        if (!worksMotionSetup.has(element)) {
          worksMotionSetup.add(element);
          const stop = motion.inView(element, () => { enter(element, 40, spring(150, 30, .1)); stop(); });
        }
        return;
      }
      enter(element, 40, spring(150, 30, .1));
    };
    document.querySelectorAll("#siteNav, .work-filters").forEach((tabs) => {
      if (!tabs.closest("[hidden]")) animateTabs(tabs);
    });
    document.querySelectorAll(".work-index :is(.work-card, .practice-card)").forEach((card) => {
      if (!card.getClientRects().length || card.closest("[hidden]")) return;
      card.removeAttribute("data-reveal");
      card.classList.add("works-motion-card");
      const frame = card.querySelector(".work-card-visual, .practice-visual");
      const image = frame?.querySelector("img");
      const title = card.querySelector("h3, h4");
      const meta = card.querySelector(".work-card-meta");
      if (!frame || !image) return;
      if (worksMotionQuery.matches) {
        card.animate([{opacity:.25},{opacity:1}], {duration:240, fill:"both", easing:"ease-out"});
        return;
      }
      const firstSetup = !worksMotionSetup.has(card);
      if (firstSetup) worksMotionSetup.add(card);

      const words = [];
      if (title && firstSetup) {
        const text = title.textContent;
        title.replaceChildren(...text.split(/(\s+)/).map((part) => {
          if (!part.trim()) return document.createTextNode(part);
          const word = document.createElement("span");
          word.className = "works-motion-word";
          word.textContent = part;
          words.push(word);
          return word;
        }));
      }
      enter(card, 80, spring(150, 30));
      frame.style.clipPath = "inset(0% 0% 100% 0%)";
      words.forEach((word) => { word.style.opacity = ".001"; });
      if (meta) meta.style.opacity = ".001";
      const reveal = () => {
        if (worksMotionQuery.matches) {
          frame.style.clipPath = "";
          words.forEach((word) => { word.style.opacity = ""; });
          if (meta) meta.style.opacity = "";
        } else {
          motion.animate(frame, { clipPath: ["inset(0% 0% 100% 0%)", "inset(0% 0% 0% 0%)"] }, spring(300, 60, .1));
          words.forEach((word, index) => enter(word, 20, spring(150, 40, .1 + index * .05)));
          if (meta) enter(meta, 20, spring(150, 30, .2));
        }
      };
      if (firstSetup) {
        const stop = motion.inView(card, () => { reveal(); stop(); }, viewport);
      } else reveal();
      let hoverAnimation;
      const setHover = (active) => {
        hoverAnimation?.stop();
        hoverAnimation = motion.animate(image, { scale: active ? 1.3 : 1, filter: active ? "grayscale(1)" : "grayscale(0)" }, spring(300, 60));
      };
      if (firstSetup) {
        card.addEventListener("pointerenter", (event) => {
          if (event.pointerType !== "touch" && worksHoverQuery.matches && !worksMotionQuery.matches) setHover(true);
        });
        card.addEventListener("pointerleave", () => { if (hoverAnimation) setHover(false); });
      }
    });
  }

  function navigatePageView(view, replace = false, hash = viewHashes[view]) {
    if (!pageViews.has(view)) return;
    viewScrollPositions.set(activePageView, window.scrollY);
    const filterChange = activePageView === view && location.hash !== `#${hash}`;
    const state = { ...(history.state || {}), portfolioView: view };
    const url = `${location.pathname}${location.search}#${hash}`;
    if (replace) history.replaceState(state, "", url);
    else history.pushState(state, "", url);
    restorePageView(view);
    animateNavigation(view, filterChange);
  }
  const scheduleActiveNav = () => {
    if (navFrame) return;
    navFrame = requestAnimationFrame(() => { navFrame = 0; if (activePageView === "home") updateActiveNav(); });
  };
  window.addEventListener("scroll", scheduleActiveNav, { passive: true });
  window.addEventListener("resize", scheduleActiveNav);
  history.replaceState({ ...(history.state || {}), portfolioView: viewFromHash() }, "", location.href);
  restorePageView(viewFromHash());
  document.addEventListener("click", (event) => {
    const routeLink = event.target.closest("a[data-view-target]");
    if (!routeLink || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    navigatePageView(routeLink.dataset.viewTarget, false, routeLink.hash.slice(1));
  });
  menuButton.addEventListener("click", () => { const open = menuButton.getAttribute("aria-expanded") !== "true"; menuButton.setAttribute("aria-expanded", String(open)); menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation"); nav.classList.toggle("is-open", open); });
  nav.addEventListener("click", (event) => { if (event.target.closest("a")) { menuButton.setAttribute("aria-expanded", "false"); menuButton.setAttribute("aria-label", "Open navigation"); nav.classList.remove("is-open"); } });
  $("#contactForm").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const subject = `${form.get("enquiry")}: ${form.get("name")}`;
    const body = [`Name: ${form.get("name")}`, `Email: ${form.get("email")}`, `Organisation / University: ${form.get("organisation") || "—"}`, `Enquiry: ${form.get("enquiry")}`, "", form.get("message")].join("\n");
    $("#formNote").textContent = "Your email app should open with this message ready to send.";
    window.location.href = `mailto:omashee68@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  });
})();

