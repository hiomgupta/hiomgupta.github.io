const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

const main = document.querySelector("#main");
if (main) {
  let previousWidth = 0;
  const updateMobileScale = () => {
    const width = main.clientWidth;
    if (width === previousWidth) return;
    previousWidth = width;
    main.style.setProperty("--mobile-scale", String(width / 1200));
  };
  new ResizeObserver(updateMobileScale).observe(main);
  updateMobileScale();
}

const moreWork = document.querySelector("#more-work");
const loadMore = document.querySelector("#work-load-more");
const firstMoreProject = moreWork && moreWork.querySelector("a");
if (firstMoreProject && loadMore) {
  moreWork.hidden = true;
  loadMore.hidden = false;
  loadMore.addEventListener("click", () => {
    moreWork.hidden = false;
    loadMore.setAttribute("aria-expanded", "true");
    loadMore.hidden = true;
    firstMoreProject.focus({ preventScroll: true });
  });
}

const gallery = document.querySelector("#tinkers section");
if (gallery) {
  gallery.setAttribute("aria-label", "Photography and experiments");
  gallery.tabIndex = 0;
  const track = gallery.querySelector("ul");
  const firstGroup = track.firstElementChild;
  if (firstGroup) {
    if (track.children.length < 2) {
      track.append(firstGroup.cloneNode(true));
    }
    for (const clone of [...track.children].slice(1)) {
      clone.classList.add("gallery-clone");
      clone.setAttribute("aria-hidden", "true");
      clone.inert = true;
      clone.removeAttribute("id");
      for (const element of clone.querySelectorAll("[id]")) {
        element.removeAttribute("id");
      }
    }
    const updateDistance = () => {
      const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
      const distance = firstGroup.getBoundingClientRect().width + gap;
      track.style.setProperty("--gallery-distance", `${distance}px`);
      track.style.setProperty("--gallery-duration", `${distance / 100}s`);
    };
    new ResizeObserver(updateDistance).observe(firstGroup);
    updateDistance();
    gallery.classList.add("gallery-ready");

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "gallery-toggle";
    toggle.textContent = "Pause gallery";
    toggle.setAttribute("aria-pressed", "false");
    toggle.addEventListener("click", () => {
      const paused = gallery.classList.toggle("gallery-paused");
      toggle.setAttribute("aria-pressed", String(paused));
      toggle.textContent = paused ? "Play gallery" : "Pause gallery";
    });
    gallery.parentElement.append(toggle);
  }
}

for (const form of document.querySelectorAll(".contact-form")) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name")).trim();
    const email = String(data.get("email")).trim();
    const message = String(data.get("message")).trim();
    if (!name || !message) {
      const field = form.elements.namedItem(!name ? "name" : "message");
      field.setCustomValidity("Please enter more than spaces.");
      field.reportValidity();
      field.addEventListener("input", () => field.setCustomValidity(""), { once: true });
      return;
    }
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\nFrom: ${name}\nEmail: ${email}`);
    location.href = `${form.action}?subject=${subject}&body=${body}`;
  });
}

const video = document.querySelector("video");
if (video) {
  video.addEventListener("error", () => {
    const notice = document.createElement("p");
    notice.className = "video-error";
    notice.textContent = "The video could not load. ";
    const download = document.createElement("a");
    download.href = video.currentSrc || video.src;
    download.textContent = "Open the video file";
    notice.append(download);
    video.after(notice);
  }, { once: true });
}

reducedMotion.addEventListener("change", () => {
  if (reducedMotion.matches && video) video.pause();
});
