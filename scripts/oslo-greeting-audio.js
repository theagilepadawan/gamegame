// Play the supplied Nicolai recording on the title screen's greeting button.
// The game's registered clip handles ducking, live mix changes and playback
// through either its active Web Audio graph or its direct-media fallback.
window.LR_OSLO_GREETING_AUDIO = (() => {
  let greeting = null;

  function play() {
    const mixer = window.SA;
    if (!mixer?.enabled || mixer.fxVolume <= 0 || mixer.scene !== "home" || document.hidden)
      return false;

    mixer.home();
    mixer.init();
    mixer.clip("laugh");
    greeting = mixer.clips.laugh;
    return mixer.activeClip === greeting;
  }

  function stop() {
    const mixer = window.SA;
    if (greeting && mixer?.scene === "home" && mixer.activeClip === greeting)
      mixer.stopClips();
    greeting = null;
  }

  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  return {play, stop};
})();
