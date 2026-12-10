import { $ } from "../core/dom.js";

const pad = n => String(n).padStart(2, "0");
const show = s => `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;

export default {
  id: "pomodoro",
  name: "Study Timer",
  icon: "🍅",
  category: "Productivity",
  audience: ["school", "college", "professional"],
  description: "A Pomodoro timer with focus sessions, short breaks and a long break.",
  short: "Focus sessions with breaks, using the Pomodoro method.",
  instructions: "Work in focused blocks, then rest. After the chosen number of sessions you get a longer break. Keep this tab open so the alarm can sound.",
  fields: `
      <div class="timer" id="timer" aria-live="off">
        <div class="timer-phase" id="timerPhase">Focus</div>
        <div class="timer-clock" id="timerClock">25:00</div>
      </div>
      <div class="action-row">
        <button class="btn btn-primary" id="timerStart">Start</button>
        <button class="btn btn-outline" id="timerSkip">Skip</button>
        <button class="btn btn-secondary" id="reset">Reset</button>
      </div>
      <div class="grid-2">
        <div><label class="field-label" for="tmFocus">Focus (min)</label><input class="field" type="number" id="tmFocus" value="25" min="1" max="120"></div>
        <div><label class="field-label" for="tmBreak">Short break (min)</label><input class="field" type="number" id="tmBreak" value="5" min="1" max="60"></div>
        <div><label class="field-label" for="tmLong">Long break (min)</label><input class="field" type="number" id="tmLong" value="15" min="1" max="60"></div>
        <div><label class="field-label" for="tmEvery">Sessions before long break</label><input class="field" type="number" id="tmEvery" value="4" min="2" max="10"></div>
      </div>
    `,
  mount({ result, onReset }) {
    const baseTitle = document.title;
    let phase = "focus", done = 0, running = false, endAt = 0, left = 0, timer = null;
    const mins = id => Math.min(Math.max(parseInt($(id).value, 10) || 1, 1), 120);
    const length = () => (phase === "focus" ? mins("tmFocus") : phase === "break" ? mins("tmBreak") : mins("tmLong")) * 60;
    const names = { focus: "Focus", break: "Short break", long: "Long break" };

    const paint = () => {
      $("timerClock").textContent = show(left);
      $("timerPhase").textContent = names[phase];
      $("timer").dataset.phase = phase;
      document.title = running ? `${show(left)} ${names[phase]} - ToolNest` : baseTitle;
      $("timerStart").textContent = running ? "Pause" : (left < length() ? "Resume" : "Start");
    };

    const report = () => result.show({
      label: "Today",
      main: `${done} session${done === 1 ? "" : "s"} done`,
      sub: `${done * mins("tmFocus")} focused minutes so far`,
      copy: ""
    });

    const beep = () => {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [0, 0.25, 0.5].forEach(t => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.connect(g); g.connect(ctx.destination); o.frequency.value = 880; g.gain.value = 0.15;
          o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.15);
        });
      } catch (e) {}
    };

    const next = (completed) => {
      if (phase === "focus") {
        if (completed) { done++; report(); }
        phase = done > 0 && done % mins("tmEvery") === 0 && completed ? "long" : "break";
      } else phase = "focus";
      left = length();
    };

    const tick = () => {
      left = Math.max(0, Math.round((endAt - Date.now()) / 1000));
      if (left === 0) { beep(); next(true); endAt = Date.now() + left * 1000; }
      paint();
    };

    const stop = () => { running = false; clearInterval(timer); timer = null; };

    $("timerStart").addEventListener("click", () => {
      if (running) { stop(); return paint(); }
      running = true; endAt = Date.now() + left * 1000;
      timer = setInterval(tick, 250); paint();
    });

    $("timerSkip").addEventListener("click", () => {
      const wasRunning = running; stop(); next(false);
      if (wasRunning) { running = true; endAt = Date.now() + left * 1000; timer = setInterval(tick, 250); }
      paint();
    });

    ["tmFocus", "tmBreak", "tmLong"].forEach(id => $(id).addEventListener("input", () => {
      if (!running) { left = length(); paint(); }
    }));

    onReset(() => { stop(); phase = "focus"; done = 0; left = length(); paint(); });

    left = length(); paint();
  }
};
