(() => {
  const tagList = document.getElementById("about-work-tags");
  const status = document.getElementById("about-tags-status");
  const toggle = document.getElementById("about-tags-toggle");

  if (!tagList || !status || !toggle) {
    return;
  }

  toggle.addEventListener("click", () => {
    const expanded = tagList.classList.toggle("is-expanded");
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.textContent = expanded ? "Show fewer tags" : "Show all tags";
  });

  fetch("projects.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load projects: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      const projects = Array.isArray(data.projects) ? data.projects : [];
      const uniqueTags = new Map();

      for (const project of projects) {
        if (!Array.isArray(project.tags)) {
          continue;
        }

        for (const value of project.tags) {
          if (typeof value !== "string" || !value.trim()) {
            continue;
          }

          const tag = value.trim();
          const key = tag.toLocaleLowerCase();
          if (!uniqueTags.has(key)) {
            uniqueTags.set(key, tag);
          }
        }
      }

      for (const tag of uniqueTags.values()) {
        const item = document.createElement("li");
        item.className = "about-work-tag";
        item.textContent = tag;
        tagList.append(item);
      }

      toggle.hidden = uniqueTags.size <= 9;
      status.textContent = uniqueTags.size ? "" : "No project tags have been added yet.";
    })
    .catch(() => {
      status.textContent = "Project tags could not be loaded.";
    });
})();