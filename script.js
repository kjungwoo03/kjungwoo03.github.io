import publications from "./publications/index.js";

const PUBLICATION_LINKS = [
  ["arxiv", "arXiv"],
  ["doi", "DOI"],
  ["code", "Code"],
  ["dataset", "Dataset"],
];

const NEWS_PREVIEW_COUNT = 6;

function appendAuthors(container, authors, coFirstAuthors = []) {
  const coFirstAuthorSet = new Set(
    Array.isArray(coFirstAuthors) ? coFirstAuthors : []
  );

  authors.forEach((author, index) => {
    if (index > 0) container.append(", ");

    if (author === "Jungwoo Kim") {
      const self = document.createElement("span");
      self.className = "author-self";
      self.textContent = author;
      container.append(self);
    } else {
      container.append(author);
    }

    if (coFirstAuthorSet.has(author)) {
      const marker = document.createElement("sup");
      marker.className = "co-first-marker";
      marker.setAttribute("aria-label", "equal contribution");
      marker.textContent = "*";
      container.append(marker);
    }
  });
}

function createPublicationItem(publication) {
  const article = document.createElement("article");
  article.className = "publication-item";
  article.dataset.publicationId = publication.id;

  const copy = document.createElement("div");
  copy.className = "publication-copy";

  const heading = document.createElement("h3");
  const titleUrl = publication.links.arxiv || publication.links.doi;
  if (titleUrl) {
    const titleLink = document.createElement("a");
    titleLink.href = titleUrl;
    titleLink.textContent = publication.title;
    heading.append(titleLink);
  } else {
    heading.append(publication.title);
  }

  const authors = document.createElement("p");
  authors.className = "authors";
  appendAuthors(
    authors,
    publication.authors,
    publication.coFirstAuthors
  );

  const venue = document.createElement("p");
  venue.className = "venue";
  const venueName = publication.venueLabel || publication.venue;
  venue.textContent = `${venueName} · ${publication.releaseDate.slice(0, 4)}`;

  const metadata = document.createElement("div");
  metadata.className = "publication-meta";
  metadata.append(venue);

  PUBLICATION_LINKS.forEach(([key, label]) => {
    const url = publication.links[key];
    if (!url) return;

    const link = document.createElement("a");
    link.href = url;
    link.textContent = label;
    metadata.append(link);
  });

  copy.append(heading, authors, metadata);
  article.append(copy);
  return article;
}

function renderPublications(venueType = "all") {
  const list = document.querySelector("#publication-list");
  if (!list) return;

  const allPublications = publications
    .filter(
      (publication) =>
        typeof publication.releaseDate === "string" && publication.releaseDate.trim()
    )
    .map((publication, sourceIndex) => ({ ...publication, sourceIndex }))
    .sort(
      (a, b) =>
        b.releaseDate.localeCompare(a.releaseDate) || a.sourceIndex - b.sourceIndex
    );

  const sorted = venueType === "all"
    ? allPublications
    : allPublications.filter((publication) => publication.venueType === venueType);

  const fragment = document.createDocumentFragment();

  if (sorted.length === 0) {
    const empty = document.createElement("p");
    empty.className = "publications-empty";
    empty.textContent = venueType === "all"
      ? "No publications to display."
      : `No ${venueType.replaceAll("-", " ")} publications to display.`;
    fragment.append(empty);
  }

  sorted.forEach((publication) => {
    fragment.append(createPublicationItem(publication));
  });

  list.replaceChildren(fragment);
}

(() => {
  renderPublications();

  const publicationFilters = document.querySelector(".publication-filters");
  publicationFilters?.addEventListener("click", (event) => {
    const selected = event.target.closest("button[data-publication-type]");
    if (!selected || !publicationFilters.contains(selected)) return;

    publicationFilters.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button === selected));
    });
    renderPublications(selected.dataset.publicationType);
  });

  const menuToggle = document.querySelector(".menu-toggle");
  const siteMenu = document.querySelector(".site-menu");
  const newsToggle = document.querySelector(".news-toggle");
  const newsItems = [...document.querySelectorAll(".news-item")];
  const extraNews = newsItems.slice(NEWS_PREVIEW_COUNT);

  newsItems.forEach((item, index) => {
    const isExtra = index >= NEWS_PREVIEW_COUNT;
    item.classList.toggle("is-extra", isExtra);
    item.hidden = isExtra;
  });

  newsToggle.hidden = extraNews.length === 0;

  menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    siteMenu.classList.toggle("is-open", open);
  });

  siteMenu.addEventListener("click", (event) => {
    if (event.target.closest("a") && window.innerWidth <= 800) {
      menuToggle.setAttribute("aria-expanded", "false");
      siteMenu.classList.remove("is-open");
    }
  });

  newsToggle.addEventListener("click", () => {
    const expanded = newsToggle.getAttribute("aria-expanded") === "true";
    extraNews.forEach((item) => {
      item.hidden = expanded;
    });
    newsToggle.setAttribute("aria-expanded", String(!expanded));
    newsToggle.textContent = expanded ? "show more news" : "show less news";
  });

  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];
  const sectionLinks = new Map(
    navLinks.map((link) => [document.querySelector(link.getAttribute("href")), link])
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (!visible) return;
        navLinks.forEach((link) => link.classList.remove("is-active"));
        sectionLinks.get(visible.target)?.classList.add("is-active");
      },
      { rootMargin: "-20% 0px -65%", threshold: [0, 0.2, 0.5] }
    );

    sectionLinks.forEach((_, section) => {
      if (section) observer.observe(section);
    });
  }
})();
