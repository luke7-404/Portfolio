(() => {
  const root = document.documentElement;
  const transitionDuration = 720;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const params = new URLSearchParams(window.location.search);
  const incomingX = Number(params.get("slideX"));
  const incomingY = Number(params.get("slideY"));
  const hasIncomingDirection =
    params.has("slideX") &&
    params.has("slideY") &&
    Number.isFinite(incomingX) &&
    Number.isFinite(incomingY) &&
    Math.abs(incomingX) <= 1 &&
    Math.abs(incomingY) <= 1;
  let entryTransitionEndHandler = null;

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) {
      return;
    }

    const backLink = event.target.closest("[data-back-navigation]");
    if (!backLink) {
      return;
    }

    event.preventDefault();
    if (hasIncomingDirection) {
      window.navigateWithSlide(backLink.href, -incomingX, -incomingY);
    } else {
      window.location.assign(backLink.href);
    }
  });

  if (hasIncomingDirection && !reducedMotion) {
    root.style.setProperty("--page-slide-x", `${-incomingX * 100}vw`);
    root.style.setProperty("--page-slide-y", `${-incomingY * 100}vh`);
    root.classList.add("page-entering");
    entryTransitionEndHandler = (event) => {
      if (event.target !== document.body || event.propertyName !== "transform") {
        return;
      }

      root.classList.remove("page-entering", "page-entered");
      root.removeEventListener("transitionend", entryTransitionEndHandler);
      entryTransitionEndHandler = null;
    };
    root.addEventListener("transitionend", entryTransitionEndHandler);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => root.classList.add("page-entered"));
    });

    params.delete("slideX");
    params.delete("slideY");
    const query = params.toString();
    history.replaceState(
      null,
      "",
      `${location.pathname}${query ? `?${query}` : ""}${location.hash}`,
    );
  }

  let isNavigating = false;
  window.navigateWithSlide = (destination, directionX, directionY) => {
    if (isNavigating) {
      return;
    }

    const target = new URL(destination, window.location.href);
    target.searchParams.set("slideX", String(directionX));
    target.searchParams.set("slideY", String(directionY));

    if (reducedMotion) {
      window.location.assign(target.href);
      return;
    }

    isNavigating = true;
    if (entryTransitionEndHandler) {
      root.removeEventListener("transitionend", entryTransitionEndHandler);
      entryTransitionEndHandler = null;
    }
    root.classList.remove("page-entering", "page-entered");
    root.style.setProperty("--page-slide-x", `${directionX * 100}vw`);
    root.style.setProperty("--page-slide-y", `${directionY * 100}vh`);
    root.classList.add("page-leaving");
    window.setTimeout(
      () => window.location.assign(target.href),
      transitionDuration,
    );
  };
})();
