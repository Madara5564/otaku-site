const data = window.OTAKU_PUBLIC || { anime: [], films: [], tracks: [] };
const grid = document.querySelector("#grid");
const search = document.querySelector("#search");
const count = document.querySelector("#resultCount");
const empty = document.querySelector("#empty");
const more = document.querySelector("#loadMore");
const modal = document.querySelector("#modal");
const modalTitle = document.querySelector("#modalTitle");
const modalSub = document.querySelector("#modalSub");
const modalContent = document.querySelector("#modalContent");
let filter = "all";
let limit = 48;

function makeArt(title, index) {
  const art = document.createElement("div");
  art.className = "public-art";
  art.style.setProperty("--hue", String((index * 47 + 278) % 360));
  const symbol = document.createElement("span");
  symbol.className = "public-art-symbol";
  symbol.textContent = String(index + 1).padStart(2, "0");
  const caption = document.createElement("span");
  caption.className = "public-art-title";
  caption.textContent = title;
  art.append(symbol, caption);
  return art;
}

function textNode(className, text) {
  const node = document.createElement("p");
  node.className = className;
  node.textContent = text;
  return node;
}

function openGuide(title, kind) {
  modalTitle.textContent = title;
  modalSub.textContent = "Les options officielles varient selon le pays.";
  modalContent.replaceChildren(makeArt(title, title.length));
  modalContent.append(textNode("synopsis", "Ce catalogue ne diffuse pas les fichiers. Cherche ce titre sur une plateforme autorisée dans ta région."));
  const link = document.createElement("a");
  link.className = "btn";
  link.href = kind === "tracks" ? "https://open.spotify.com/search/" + encodeURIComponent(title) : "https://www.justwatch.com/";
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = kind === "tracks" ? "Chercher sur Spotify ↗" : "Chercher un service légal ↗";
  modalContent.append(link);
  modal.classList.add("open");
  document.querySelector("#close").focus();
}

function showSeasons(series) {
  modalTitle.textContent = series.title;
  modalSub.textContent = [series.originalTitle, series.year, series.status].filter(Boolean).join(" · ");
  modalContent.replaceChildren();
  const facts = [series.year, series.rating ? "★ " + series.rating : "", series.genres?.join(" · "), series.certification].filter(Boolean);
  modalContent.append(textNode("public-meta", facts.join(" · ")));
  const list = document.createElement("div");
  for (const season of series.seasons || []) {
    const section = document.createElement("section");
    section.className = "public-season";
    const heading = document.createElement("h3");
    heading.textContent = season.title || "Saison " + season.number;
    section.append(heading, textNode("public-meta", (season.episodes || []).length + " épisodes"));
    const episodes = document.createElement("ul");
    for (const episode of season.episodes || []) {
      const item = document.createElement("li");
      item.textContent = (episode.number ? "Épisode " + episode.number + " · " : "") + episode.title;
      episodes.append(item);
    }
    section.append(episodes);
    list.append(section);
  }
  modalContent.append(list);
  const link = document.createElement("a");
  link.className = "btn";
  link.href = "https://www.justwatch.com/";
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Chercher une diffusion légale ↗";
  modalContent.append(link);
  modal.classList.add("open");
  document.querySelector("#close").focus();
}

function makeCard(item, index) {
  const card = document.createElement("article");
  card.className = "tile";
  card.append(makeArt(item.title, index));
  const body = document.createElement("div");
  body.className = "tile-body";
  const badge = document.createElement("span");
  badge.className = "count";
  badge.textContent = item.kind === "anime" ? "ANIMÉ" : item.kind === "film" ? "FILM" : item.group;
  const title = document.createElement("h3");
  title.textContent = item.title;
  const facts = [item.year, item.runtime ? item.runtime + " min" : "", item.rating ? "★ " + item.rating : "", item.genres?.slice(0, 2).join(" · ")].filter(Boolean);
  const info = textNode("public-meta", facts.join(" · "));
  const button = document.createElement("button");
  button.className = "public-action";
  button.type = "button";
  button.textContent = item.kind === "anime" ? "Voir les saisons" : item.kind === "film" ? "Options légales" : "Écouter légalement";
  button.addEventListener("click", () => item.kind === "anime" ? showSeasons(item) : openGuide(item.title, item.kind));
  body.append(badge, title, info, button);
  card.append(body);
  return card;
}

function render() {
  const query = search.value.trim().toLocaleLowerCase("fr");
  const all = filter === "all"
    ? [...data.anime.map((item) => ({ ...item, kind: "anime" })), ...data.films.map((item) => ({ ...item, kind: "film" })), ...data.tracks.map((item) => ({ ...item, kind: "tracks" }))]
    : filter === "anime" ? data.anime.map((item) => ({ ...item, kind: "anime" }))
    : filter === "films" ? data.films.map((item) => ({ ...item, kind: "film" }))
    : data.tracks.map((item) => ({ ...item, kind: "tracks" }));
  const items = all.filter((item) => {
    const epText = item.kind === "anime" ? (item.seasons || []).flatMap((season) => season.episodes || []).map((ep) => ep.title).join(" ") : "";
    return (item.title + " " + epText + " " + (item.group || "")).toLocaleLowerCase("fr").includes(query);
  });
  count.textContent = items.length.toLocaleString("fr-FR") + " élément" + (items.length === 1 ? "" : "s");
  grid.replaceChildren();
  empty.hidden = items.length > 0;
  for (const [index, item] of items.slice(0, limit).entries()) grid.append(makeCard(item, index));
  more.hidden = items.length <= limit;
}

function closeModal() {
  modal.classList.remove("open");
  modalContent.replaceChildren();
}

document.querySelectorAll(".nav button").forEach((button) => button.addEventListener("click", () => {
  filter = button.dataset.filter;
  limit = 48;
  document.querySelectorAll(".nav button").forEach((tab) => tab.classList.toggle("active", tab === button));
  document.querySelector("#sectionTitle").textContent = filter === "anime" ? "Toutes les séries" : filter === "films" ? "Tous les films" : filter === "tracks" ? "Tous les titres" : "Toutes les œuvres";
  render();
}));
search.addEventListener("input", () => { limit = 48; render(); });
more.addEventListener("click", () => { limit += 48; render(); });
document.querySelector("#close").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
document.querySelector("#animeCount").textContent = data.anime.length.toLocaleString("fr-FR");
document.querySelector("#filmCount").textContent = data.films.length.toLocaleString("fr-FR");
document.querySelector("#trackCount").textContent = data.tracks.length.toLocaleString("fr-FR");
render();
