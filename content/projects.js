(() => {
  const page = document.querySelector("[data-project-type]");
  const timeline = document.querySelector(".project-timeline");
  const status = document.querySelector(".project-empty");

  if (!page || !timeline || !status) {
    return;
  }

  const parseDate = (value) => {
    const match = typeof value === "string" && /^(\d{1,2})\/(\d{4})$/.exec(value);
    if (!match) {
      return null;
    }

    const month = Number(match[1]);
    const year = Number(match[2]);
    if (month < 1 || month > 12) {
      return null;
    }

    return {
      month,
      year,
      sortValue: year * 12 + month,
      monthName: new Intl.DateTimeFormat("en", { month: "long" }).format(
        new Date(year, month - 1, 1),
      ),
      iso: `${year}-${String(month).padStart(2, "0")}`,
    };
  };

  const getRepositoryUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) {
      return null;
    }

    return new URL(
      `https://github.com/luke7-404/${encodeURIComponent(value.trim())}`,
    );
  };

  const createProjectEntry = (project, date) => {
    const entry = document.createElement("li");
    entry.className = "project-entry";

    const time = document.createElement("time");
    time.className = "project-date";
    time.dateTime = date.iso;

    const year = document.createElement("span");
    year.className = "project-year";
    year.textContent = String(date.year);

    const month = document.createElement("span");
    month.className = "project-month";
    month.textContent = date.monthName;
    time.append(year, month);

    const card = document.createElement("article");
    card.className = "project-card";

    const title = document.createElement("h2");
    title.textContent = project.Title.trim();
    card.append(title);

    const details = document.createElement("div");
    details.className = "project-card-details";

    const description = document.createElement("p");
    description.textContent = project.Description ?? "";
    details.append(description);

    const repositoryLink = getRepositoryUrl(project.link);
    const link = document.createElement("a");
    link.className = "project-repo-link";
    link.href = repositoryLink.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View repository";
    details.append(link);

    const tags = Array.isArray(project.tags)
      ? project.tags.filter((tag) => typeof tag === "string" && tag.trim())
      : [];
    if (tags.length > 0) {
      const tagList = document.createElement("ul");
      tagList.className = "project-tags";
      tagList.setAttribute("aria-label", "Project tags");
      for (const tag of tags) {
        const tagItem = document.createElement("li");
        tagItem.textContent = tag.trim();
        tagList.append(tagItem);
      }
      details.append(tagList);
    }

    card.append(details);
    entry.append(time, card);
    return entry;
  };

  fetch("projects.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load projects: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      const projectType = page.dataset.projectType;
      const projects = Array.isArray(data.projects) ? data.projects : [];
      const matchingProjects = projects
        .map((project, index) => ({
          project,
          index,
          date: parseDate(project.Date),
        }))
        .filter(({ project, date }) => {
          if (!date || typeof project.Title !== "string" || !project.Title.trim()) {
            return false;
          }
          if (String(project.Type).toLowerCase() !== projectType) {
            return false;
          }

          return getRepositoryUrl(project.link) !== null;
        })
        .sort((left, right) => right.date.sortValue - left.date.sortValue || left.index - right.index);

      for (const { project, date } of matchingProjects) {
        timeline.append(createProjectEntry(project, date));
      }

      status.textContent = matchingProjects.length
        ? ""
        : `No ${projectType} projects have been added yet.`;
    })
    .catch(() => {
      status.textContent = "Projects could not be loaded. Check the projects.json file.";
    });
})();