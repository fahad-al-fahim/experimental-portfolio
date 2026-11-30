/* Boot: scene first (so it warms up behind the loader), then the motion system. */
document.addEventListener("DOMContentLoaded", function () {
  if (window.FahadScene) FahadScene.init(document.getElementById("gl"));
  if (window.gsap && window.ScrollTrigger) FahadAnim.init();
  else {
    var l = document.getElementById("loader");
    if (l) l.remove();
  }
});
