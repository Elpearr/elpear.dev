// looping image carousel. slides are shuffled on load and the track wraps
// around forever: after each move the slide that left one end is moved to the other.
// without this script the strip just scrolls sideways.
document.querySelectorAll(".carousel").forEach(carousel => {
  const viewport = carousel.querySelector(".carousel-viewport");
  const track = carousel.querySelector(".carousel-track");
  const arrows = carousel.querySelector(".carousel-arrows");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "transform 0.45s cubic-bezier(.2, .7, .2, 1)";

  // shuffle so there's no set order
  const slides = [...track.children];
  for (let i = slides.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [slides[i], slides[j]] = [slides[j], slides[i]];
  }
  slides.forEach(s => track.appendChild(s));

  carousel.classList.add("is-enhanced");
  arrows.hidden = false;

  let busy = false;

  const setX = (x, animate) => {
    track.style.transition = animate && !reduceMotion ? EASE : "none";
    track.style.transform = `translateX(${x}%)`;
  };

  const afterMove = fn => {
    if (reduceMotion) { fn(); return; }
    let done = false;
    const finish = () => { if (!done) { done = true; fn(); } };
    track.addEventListener("transitionend", finish, { once: true });
    setTimeout(finish, 600);
  };

  function next() {
    if (busy) return;
    busy = true;
    setX(-100, true);
    afterMove(() => {
      track.appendChild(track.firstElementChild);
      setX(0, false);
      busy = false;
    });
  }

  function prev() {
    if (busy) return;
    busy = true;
    track.prepend(track.lastElementChild);
    setX(-100, false);
    track.getBoundingClientRect(); // commit the jump before animating back
    setX(0, true);
    afterMove(() => { busy = false; });
  }

  carousel.querySelector(".carousel-next").addEventListener("click", next);
  carousel.querySelector(".carousel-prev").addEventListener("click", prev);

  // swipe on touch screens
  let startX = null;
  viewport.addEventListener("pointerdown", e => { startX = e.clientX; });
  viewport.addEventListener("pointerup", e => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) dx < 0 ? next() : prev();
  });
  viewport.addEventListener("pointercancel", () => { startX = null; });
});
