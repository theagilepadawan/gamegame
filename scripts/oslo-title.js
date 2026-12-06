// The Christmas edition opens on its postcard. The main arcade keeps its Story entry.
window.LR_OSLO_TITLE = (() => {
  const cover = document.querySelector(".oslo-cover");
  const actor = cover.querySelector(".oslo-menu-runner");
  const parcel = cover.querySelector(".oslo-parcel");
  const caption = document.getElementById("oslo-greeting-caption");
  const button = document.getElementById("oslo-greet");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const atlas = new Image();
  const poses = [[0,1],[200,2],[380,3],[550,4],[780,5],[1060,4],[1320,5],[1550,4],[1780,6],[2010,7],[2580,0]];
  const modes = ["chapter", "endless", "oslo"];
  let active = false, loading, cueTimer, restTimer;

  function initialMode() {
    const requested = new URLSearchParams(location.search).get("mode");
    if (modes.includes(requested)) return requested;
    if (!location.pathname.endsWith("/The-Long-Run-Christmas-in-Oslo.html")) return "chapter";
    try {
      const previous = localStorage.getItem("lr.home.mode");
      if (modes.includes(previous)) return previous;
    } catch {}
    return "oslo";
  }
  function remember(mode) {
    try { localStorage.setItem("lr.home.mode", mode); } catch {}
  }
  function setPose(frame) {
    actor.dataset.pose = String(frame);
    actor.style.backgroundPosition = (frame % 4 * 100 / 3) + "% " + (frame < 4 ? 0 : 100) + "%";
  }
  function loadAvatar() {
    if (!loading) {
      atlas.decoding = "async";
      atlas.src = "assets/oslo-christmas/santa-greeting.webp";
      loading = atlas.decode().then(() => {
        actor.style.backgroundImage = 'url("' + atlas.src + '")';
        actor.style.backgroundSize = "400% 200%";
        cover.dataset.ready = "true";
        setPose(0);
      }).catch(() => { loading = null; });
    }
    return loading;
  }
  function showDeliveryArt() {
    if (!window.LR_OSLO?.ready()) return;
    if (cover.dataset.ready !== "true") {
      actor.style.backgroundImage = 'url("' + LR_OSLO.images.runner.src + '")';
      actor.style.backgroundSize = "400% 300%";
      actor.style.backgroundPosition = "66.6667% 50%";
    }
    const texture = window.LR_OSLO_PROPS?.texture;
    if (texture) parcel.style.backgroundImage = 'url("' + texture.src + '")';
  }
  function available() {
    return active && !document.hidden && !document.querySelector("dialog[open], #splash");
  }
  function clearGreeting() {
    clearTimeout(cueTimer);
    clearTimeout(restTimer);
    caption.textContent = "";
    delete cover.dataset.greeting;
    if (cover.dataset.ready === "true") setPose(0);
    window.LR_OSLO_GREETING_AUDIO?.stop();
  }
  function scheduleIdle(delay = 13700) {
    clearTimeout(restTimer);
    if (available() && !motion.matches) restTimer = setTimeout(() => greet(false), delay);
  }
  function greet(manual) {
    if (!available()) return;
    clearGreeting();
    cover.dataset.greeting = "active";
    if (manual) {
      caption.textContent = "Ho, ho, ho!";
      window.LR_OSLO_GREETING_AUDIO?.play();
    }
    const animate = !motion.matches && cover.dataset.ready === "true";
    function advance(index) {
      if (!available()) { clearGreeting(); return; }
      if (animate) setPose(poses[index][1]);
      if (index + 1 < poses.length && animate) {
        cueTimer = setTimeout(() => advance(index + 1), poses[index + 1][0] - poses[index][0]);
      } else {
        cueTimer = setTimeout(() => { clearGreeting(); scheduleIdle(); }, animate ? 120 : 2350);
      }
    }
    advance(0);
  }
  function refresh() {
    clearGreeting();
    if (available()) {
      window.LR_OSLO_TITLE_WEATHER.start(cover.querySelector("canvas"));
      scheduleIdle(4200);
    } else {
      window.LR_OSLO_TITLE_WEATHER.stop();
    }
  }
  function setActive(value) {
    if (value === active) return;
    active = value;
    if (active) {
      loadAvatar();
      showDeliveryArt();
    }
    refresh();
  }
  button.addEventListener("click", () => greet(true));
  document.addEventListener("visibilitychange", refresh);
  window.addEventListener("lr:splash-ended", refresh);
  motion.addEventListener("change", refresh);
  const observer = new MutationObserver(() => { if (active) refresh(); });
  for (const dialog of document.querySelectorAll("dialog")) observer.observe(dialog, {attributes:true,attributeFilter:["open"]});
  return {initialMode, remember, setActive, showDeliveryArt};
})();
