const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Dates read "30. Jul 2021"; Date.parse handles that format inconsistently across browsers.
function projectTime(date) {
  const [day, month, year] = date.replace(".", "").split(" ");
  return new Date(Number(year), MONTHS.indexOf(month), Number(day)).getTime();
}

function projectCard(p, { colClass = "col s12 m6 l4", featured = false } = {}) {
  const repositoryLink = p.repository
    ? ` <a href="${p.repository}" target="_blank" rel="noopener">${p.repositoryText}</a>`
    : "";
  const tags = (p.tags || []).map((t) => `<span class="tag">${t}</span>`).join("");
  const secondaryLink = p.secondaryLink
    ? `<a href="${p.secondaryLink.url}" class="btn-flat blue-text" target="_blank" rel="noopener">${p.secondaryLink.text}</a>`
    : "";

  return `<div class="${colClass}">
    <div class="card card2 medium${featured ? " featured" : ""}">
      <div class="card-image">
        <img
          src="${p.image}"
          alt="${p.title}"
          ${p.width ? `width="${p.width}" height="${p.height}"` : ""}
          loading="${featured ? "eager" : "lazy"}"
          decoding="async"
        />
        <span class="card-title">${p.title}</span>
      </div>
      <div class="card-stacked">
        <div class="card-content">
          ${tags ? `<div class="tags">${tags}</div>` : ""}
          <p>${p.description}${repositoryLink}.</p>
          ${featured && p.details ? `<p class="details">${p.details}</p>` : ""}
        </div>
        <div class="card-action">
          <div class="card-links">
            <a href="${p.link}" class="btn blue" target="_blank" rel="noopener">Explore</a>
            ${secondaryLink}
          </div>
          <p class="date">${p.date}</p>
        </div>
      </div>
    </div>
  </div>`;
}

function render(id, html) {
  document.getElementById(id).insertAdjacentHTML("beforeend", html);
}

fetch("/data/projects.json")
  .then((r) => {
    if (!r.ok) throw new Error(`Failed to load projects (${r.status})`);
    return r.json();
  })
  .then((projects) => {
    projects.sort((a, b) => projectTime(b.date) - projectTime(a.date));

    const featured = projects.filter((p) => p.featured);
    const selected = projects.filter((p) => p.selected && !p.featured);
    const earlier = projects.filter((p) => !p.selected && !p.featured);

    render(
      "featured-project",
      featured.map((p) => projectCard(p, { colClass: "col s12", featured: true })).join("")
    );
    render("projects-grid", selected.map((p) => projectCard(p)).join(""));
    render("earlier-grid", earlier.map((p) => projectCard(p)).join(""));
    document.getElementById("earlier-heading").hidden = earlier.length === 0;
  })
  .catch((err) => {
    console.error("Could not load projects:", err);
    render(
      "projects-grid",
      `<p class="col s12 center-align">Projects could not be loaded. Please try again later.</p>`
    );
  });
