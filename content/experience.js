(() => {
  const timeline = document.querySelector(".experience-timeline");
  const status = document.querySelector(".experience-empty");

  if (!timeline || !status) {
    return;
  }

  const parseStartDate = (value) => {
    if (typeof value !== "string") {
      return null;
    }

    const match = /^([0-9]{4})(?:-([0-9]{2}))?$/.exec(value.trim());
    if (!match) {
      return null;
    }

    const year = Number(match[1]);
    const month = match[2] ? Number(match[2]) : 1;
    if (month < 1 || month > 12) {
      return null;
    }

    return {
      year,
      sortValue: year * 12 + month,
    };
  };

  const createExperienceEntry = (experience, date) => {
    const entry = document.createElement("li");
    entry.className = "experience-entry";

    const dateBlock = document.createElement("time");
    dateBlock.className = "experience-date";
    if (experience.Start) {
      dateBlock.dateTime = experience.Start;
    }

    const year = document.createElement("span");
    year.className = "experience-year";
    year.textContent = experience.Year || String(date.year);

    const range = document.createElement("span");
    range.className = "experience-range";
    range.textContent = experience.Range || "";
    dateBlock.append(year, range);

    const card = document.createElement("article");
    card.className = "experience-card";

    const title = document.createElement("h2");
    title.textContent = experience.Title.trim();
    card.append(title);

    if (typeof experience.Role === "string" && experience.Role.trim()) {
      const role = document.createElement("p");
      role.className = "experience-role";
      role.textContent = experience.Role.trim();
      card.append(role);
    }

    const highlights = Array.isArray(experience.Highlights)
      ? experience.Highlights.filter((item) => typeof item === "string" && item.trim())
      : [];
    if (highlights.length > 0) {
      const highlightList = document.createElement("ul");
      highlightList.className = "experience-highlights";
      for (const highlight of highlights) {
        const item = document.createElement("li");
        if (highlight.toLowerCase().includes("youtube") && typeof experience.YouTube === "string" && experience.YouTube.trim()) {
          const link = document.createElement("a");
          link.className = "experience-link";
          link.href = experience.YouTube.trim();
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = highlight;
          item.append(link);
        } else {
          item.textContent = highlight.trim();
        }
        highlightList.append(item);
      }
      card.append(highlightList);
    }

    entry.append(dateBlock, card);
    return entry;
  };

  fetch(`experience.json?v=${Date.now()}`, { cache: "no-store" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Could not load experience: ${response.status}`);
      }
      return response.json();
    })
    .then((data) => {
      const experiences = Array.isArray(data.experiences) ? data.experiences : [];
      const matchingExperiences = experiences
        .map((experience, index) => ({
          experience,
          index,
          date: parseStartDate(experience.Start),
        }))
        .filter(({ experience, date }) =>
          date &&
          typeof experience.Title === "string" &&
          experience.Title.trim()
        )
        .sort((left, right) =>
          right.date.sortValue - left.date.sortValue || left.index - right.index
        );

      for (const { experience, date } of matchingExperiences) {
        timeline.append(createExperienceEntry(experience, date));
      }

      status.textContent = matchingExperiences.length
        ? ""
        : "No experience has been added yet.";
    })
    .catch(() => {
      status.textContent = "Experience could not be loaded. Check the experience.json file.";
    });
})();
