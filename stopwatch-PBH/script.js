(() => {
  "use strict";

  const APP_LOG_PREFIX = "[App]";
  const stopwatchIntervalMs = 10;
  const countdownIntervalMs = 100;

  const dom = {
    modeTabs: Array.from(document.querySelectorAll("[data-mode-tab]")),
    panels: Array.from(document.querySelectorAll("[data-panel]")),

    stopwatch: {
      panel: document.getElementById("stopwatch-panel"),
      display: document.getElementById("stopwatch-display"),
      status: document.getElementById("stopwatch-status"),
      startButton: document.getElementById("stopwatch-start"),
      pauseButton: document.getElementById("stopwatch-pause"),
      resumeButton: document.getElementById("stopwatch-resume"),
      resetButton: document.getElementById("stopwatch-reset"),
      lapButton: document.getElementById("stopwatch-lap"),
      lapList: document.getElementById("lap-list"),
      lapsMeta: document.getElementById("laps-meta"),
    },

    countdown: {
      panel: document.getElementById("countdown-panel"),
      form: document.getElementById("countdown-form"),
      display: document.getElementById("countdown-display"),
      status: document.getElementById("countdown-status"),
      hoursInput: document.getElementById("countdown-hours"),
      minutesInput: document.getElementById("countdown-minutes"),
      secondsInput: document.getElementById("countdown-seconds"),
      startButton: document.getElementById("countdown-start"),
      pauseButton: document.getElementById("countdown-pause"),
      resumeButton: document.getElementById("countdown-resume"),
      resetButton: document.getElementById("countdown-reset"),
      feedback: document.getElementById("countdown-feedback"),
    },
  };

  const Logger = {
    log(scope, message, payload) {
      if (payload !== undefined) {
        console.log(`[${scope}] ${message}`, payload);
        return;
      }
      console.log(`[${scope}] ${message}`);
    },

    warn(message, payload) {
      if (payload !== undefined) {
        console.warn(`[Warning] ${message}`, payload);
        return;
      }
      console.warn(`[Warning] ${message}`);
    },

    error(message, payload) {
      if (payload !== undefined) {
        console.error(`[Error] ${message}`, payload);
        return;
      }
      console.error(`[Error] ${message}`);
    },
  };

  const TimeFormatter = {
    pad(value, size = 2) {
      return String(value).padStart(size, "0");
    },

    decomposeMilliseconds(totalMilliseconds) {
      const safeMs = Math.max(0, Math.floor(totalMilliseconds));
      const hours = Math.floor(safeMs / 3600000);
      const minutes = Math.floor((safeMs % 3600000) / 60000);
      const seconds = Math.floor((safeMs % 60000) / 1000);
      const centiseconds = Math.floor((safeMs % 1000) / 10);

      return { hours, minutes, seconds, centiseconds };
    },

    formatStopwatch(totalMilliseconds) {
      const { hours, minutes, seconds, centiseconds } =
        this.decomposeMilliseconds(totalMilliseconds);
      return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}.${this.pad(centiseconds)}`;
    },

    formatCountdown(totalMilliseconds) {
      const safeMs = Math.max(0, Math.ceil(totalMilliseconds));
      const totalSeconds = Math.floor(safeMs / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      return `${this.pad(hours)}:${this.pad(minutes)}:${this.pad(seconds)}`;
    },
  };

  const InputSanitizer = {
    sanitizeInteger(value, min, max) {
      const numericValue = Number.parseInt(String(value).trim(), 10);

      if (Number.isNaN(numericValue)) {
        return min;
      }

      return Math.min(max, Math.max(min, numericValue));
    },

    sanitizeCountdownValues(rawValues) {
      return {
        hours: this.sanitizeInteger(rawValues.hours, 0, 99),
        minutes: this.sanitizeInteger(rawValues.minutes, 0, 59),
        seconds: this.sanitizeInteger(rawValues.seconds, 0, 59),
      };
    },

    durationFromParts(parts) {
      return (parts.hours * 3600 + parts.minutes * 60 + parts.seconds) * 1000;
    },
  };

  class IntervalRunner {
    constructor(onTick, intervalMs) {
      this.onTick = onTick;
      this.intervalMs = intervalMs;
      this.timerId = null;
    }

    start() {
      if (this.timerId !== null) {
        return;
      }

      this.timerId = window.setInterval(() => {
        this.onTick();
      }, this.intervalMs);
    }

    stop() {
      if (this.timerId === null) {
        return;
      }

      window.clearInterval(this.timerId);
      this.timerId = null;
    }

    isRunning() {
      return this.timerId !== null;
    }
  }

  class Stopwatch {
    constructor() {
      this.elapsedMs = 0;
      this.startTimestamp = null;
      this.laps = [];
      this.runner = new IntervalRunner(() => {
        this.emitUpdate();
      }, stopwatchIntervalMs);
      this.onUpdate = () => {};
      this.onStateChange = () => {};
    }

    setListeners({ onUpdate, onStateChange }) {
      this.onUpdate = onUpdate;
      this.onStateChange = onStateChange;
    }

    getCurrentElapsedMs() {
      if (!this.runner.isRunning() || this.startTimestamp === null) {
        return this.elapsedMs;
      }

      return this.elapsedMs + (performance.now() - this.startTimestamp);
    }

    getState() {
      return {
        elapsedMs: this.getCurrentElapsedMs(),
        isRunning: this.runner.isRunning(),
        canResume: !this.runner.isRunning() && this.elapsedMs > 0,
        laps: [...this.laps],
      };
    }

    emitUpdate() {
      this.onUpdate(this.getState());
    }

    emitStateChange() {
      this.onStateChange(this.getState());
    }

    start() {
      if (this.runner.isRunning()) {
        return;
      }

      this.elapsedMs = 0;
      this.laps = [];
      this.startTimestamp = performance.now();
      this.runner.start();
      Logger.log("Stopwatch", "Started");
      this.emitUpdate();
      this.emitStateChange();
    }

    pause() {
      if (!this.runner.isRunning() || this.startTimestamp === null) {
        return;
      }

      this.elapsedMs += performance.now() - this.startTimestamp;
      this.startTimestamp = null;
      this.runner.stop();
      Logger.log("Stopwatch", "Paused");
      this.emitUpdate();
      this.emitStateChange();
    }

    resume() {
      if (this.runner.isRunning() || this.elapsedMs <= 0) {
        return;
      }

      this.startTimestamp = performance.now();
      this.runner.start();
      Logger.log("Stopwatch", "Resumed");
      this.emitUpdate();
      this.emitStateChange();
    }

    reset() {
      this.runner.stop();
      this.elapsedMs = 0;
      this.startTimestamp = null;
      this.laps = [];
      Logger.log("Stopwatch", "Reset");
      this.emitUpdate();
      this.emitStateChange();
    }

    addLap() {
      if (!this.runner.isRunning()) {
        return;
      }

      const now = this.getCurrentElapsedMs();
      const previousElapsed =
        this.laps.length > 0
          ? this.laps[this.laps.length - 1].totalElapsedMs
          : 0;
      const lapDurationMs = now - previousElapsed;

      this.laps.push({
        index: this.laps.length + 1,
        totalElapsedMs: now,
        lapDurationMs,
      });

      Logger.log("Stopwatch", "Lap added", {
        lap: this.laps.length,
        lapDurationMs: Math.floor(lapDurationMs),
      });

      this.emitUpdate();
      this.emitStateChange();
    }
  }

  class Countdown {
    constructor() {
      this.totalMs = 0;
      this.remainingMs = 0;
      this.endTimestamp = null;
      this.runner = new IntervalRunner(() => {
        this.handleTick();
      }, countdownIntervalMs);
      this.onUpdate = () => {};
      this.onStateChange = () => {};
      this.onFinish = () => {};
    }

    setListeners({ onUpdate, onStateChange, onFinish }) {
      this.onUpdate = onUpdate;
      this.onStateChange = onStateChange;
      this.onFinish = onFinish;
    }

    getCurrentRemainingMs() {
      if (!this.runner.isRunning() || this.endTimestamp === null) {
        return this.remainingMs;
      }

      return Math.max(0, this.endTimestamp - performance.now());
    }

    getState() {
      const remainingMs = this.getCurrentRemainingMs();

      return {
        totalMs: this.totalMs,
        remainingMs,
        isRunning: this.runner.isRunning(),
        isFinished:
          !this.runner.isRunning() && this.totalMs > 0 && remainingMs === 0,
        canResume:
          !this.runner.isRunning() && remainingMs > 0 && this.totalMs > 0,
      };
    }

    emitUpdate() {
      this.onUpdate(this.getState());
    }

    emitStateChange() {
      this.onStateChange(this.getState());
    }

    start(durationMs) {
      if (durationMs <= 0) {
        Logger.warn("Invalid countdown duration");
        return false;
      }

      this.totalMs = durationMs;
      this.remainingMs = durationMs;
      this.endTimestamp = performance.now() + durationMs;
      this.runner.stop();
      this.runner.start();

      Logger.log("Countdown", "Started", { durationMs });
      this.emitUpdate();
      this.emitStateChange();
      return true;
    }

    pause() {
      if (!this.runner.isRunning() || this.endTimestamp === null) {
        return;
      }

      this.remainingMs = Math.max(0, this.endTimestamp - performance.now());
      this.endTimestamp = null;
      this.runner.stop();
      Logger.log("Countdown", "Paused");
      this.emitUpdate();
      this.emitStateChange();
    }

    resume() {
      if (this.runner.isRunning() || this.remainingMs <= 0) {
        return;
      }

      this.endTimestamp = performance.now() + this.remainingMs;
      this.runner.start();
      Logger.log("Countdown", "Resumed");
      this.emitUpdate();
      this.emitStateChange();
    }

    reset() {
      this.runner.stop();
      this.totalMs = 0;
      this.remainingMs = 0;
      this.endTimestamp = null;
      Logger.log("Countdown", "Reset");
      this.emitUpdate();
      this.emitStateChange();
    }

    handleTick() {
      const remaining = this.getCurrentRemainingMs();

      if (remaining <= 0) {
        this.runner.stop();
        this.remainingMs = 0;
        this.endTimestamp = null;
        Logger.log("Countdown", "Finished");
        this.emitUpdate();
        this.emitStateChange();
        this.onFinish(this.getState());
        return;
      }

      this.emitUpdate();
    }
  }

  const StopwatchView = {
    render(state) {
      dom.stopwatch.display.textContent = TimeFormatter.formatStopwatch(
        state.elapsedMs,
      );
      dom.stopwatch.status.textContent = this.resolveStatusText(state);
      this.renderControls(state);
      this.renderLaps(state.laps);
    },

    resolveStatusText(state) {
      if (state.isRunning) {
        return "Running";
      }

      if (state.canResume) {
        return "Paused";
      }

      return "Ready to start";
    },

    renderControls(state) {
      dom.stopwatch.startButton.disabled =
        state.isRunning || state.elapsedMs > 0;
      dom.stopwatch.pauseButton.disabled = !state.isRunning;
      dom.stopwatch.resumeButton.disabled = state.isRunning || !state.canResume;
      dom.stopwatch.lapButton.disabled = !state.isRunning;
      dom.stopwatch.resetButton.disabled =
        !state.isRunning && state.elapsedMs === 0 && state.laps.length === 0;
    },

    renderLaps(laps) {
      dom.stopwatch.lapList.innerHTML = "";

      if (laps.length === 0) {
        dom.stopwatch.lapsMeta.textContent = "No laps yet";

        const emptyItem = document.createElement("li");
        emptyItem.className = "lap-item";
        emptyItem.innerHTML = `
          <span class="lap-item__index">—</span>
          <span class="lap-item__label">Your lap history will appear here</span>
          <span class="lap-item__time">00:00:00.00</span>
        `;
        dom.stopwatch.lapList.appendChild(emptyItem);
        return;
      }

      dom.stopwatch.lapsMeta.textContent = `${laps.length} lap${laps.length > 1 ? "s" : ""}`;

      const lapDurations = laps.map((lap) => lap.lapDurationMs);
      const bestDuration = Math.min(...lapDurations);
      const worstDuration = Math.max(...lapDurations);

      const fragment = document.createDocumentFragment();

      [...laps].reverse().forEach((lap) => {
        const item = document.createElement("li");
        item.className = "lap-item";

        if (laps.length > 1 && lap.lapDurationMs === bestDuration) {
          item.classList.add("lap-item--best");
        }

        if (laps.length > 1 && lap.lapDurationMs === worstDuration) {
          item.classList.add("lap-item--worst");
        }

        let label = "Lap time";
        if (laps.length > 1 && lap.lapDurationMs === bestDuration) {
          label = "Best lap";
        } else if (laps.length > 1 && lap.lapDurationMs === worstDuration) {
          label = "Slowest lap";
        }

        item.innerHTML = `
          <span class="lap-item__index">Lap ${lap.index}</span>
          <span class="lap-item__label">${label}</span>
          <span class="lap-item__time">${TimeFormatter.formatStopwatch(lap.lapDurationMs)}</span>
        `;

        fragment.appendChild(item);
      });

      dom.stopwatch.lapList.appendChild(fragment);
    },
  };

  const CountdownView = {
    render(state) {
      dom.countdown.display.textContent = TimeFormatter.formatCountdown(
        state.remainingMs,
      );
      dom.countdown.status.textContent = this.resolveStatusText(state);
      this.renderControls(state);
    },

    resolveStatusText(state) {
      if (state.isRunning) {
        return "Counting down";
      }

      if (state.isFinished) {
        return "Completed";
      }

      if (state.canResume) {
        return "Paused";
      }

      return "Set a time and start";
    },

    renderControls(state) {
      const hasConfiguredValue = state.totalMs > 0;

      dom.countdown.startButton.disabled = state.isRunning;
      dom.countdown.pauseButton.disabled = !state.isRunning;
      dom.countdown.resumeButton.disabled = state.isRunning || !state.canResume;
      dom.countdown.resetButton.disabled =
        !state.isRunning && !hasConfiguredValue && state.remainingMs === 0;
    },

    renderFeedback(message, modifier = "") {
      dom.countdown.feedback.className = "feedback-message";
      if (modifier) {
        dom.countdown.feedback.classList.add(modifier);
      }
      dom.countdown.feedback.textContent = message;
    },

    renderInputs(values) {
      dom.countdown.hoursInput.value =
        values.hours === 0 ? "" : String(values.hours);
      dom.countdown.minutesInput.value =
        values.minutes === 0 ? "" : String(values.minutes);
      dom.countdown.secondsInput.value =
        values.seconds === 0 ? "" : String(values.seconds);
    },
  };

  const ModeController = {
    currentMode: null,

    setMode(nextMode) {
      if (this.currentMode === nextMode) {
        return;
      }

      this.currentMode = nextMode;

      dom.modeTabs.forEach((tab) => {
        const isActive = tab.dataset.modeTab === nextMode;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
      });

      dom.panels.forEach((panel) => {
        const isActive = panel.dataset.panel === nextMode;
        panel.classList.toggle("panel--active", isActive);
        panel.hidden = !isActive;
      });

      Logger.log("UI", "Mode changed", { mode: nextMode });
    },
  };

  class TimerApp {
    constructor() {
      this.stopwatch = new Stopwatch();
      this.countdown = new Countdown();
    }

    init() {
      try {
        this.bindModelListeners();
        this.bindEvents();
        this.renderInitialState();
        Logger.log("App", "Initialized");
      } catch (error) {
        Logger.error("Application failed to initialize", error);
      }
    }

    bindModelListeners() {
      this.stopwatch.setListeners({
        onUpdate: (state) => StopwatchView.render(state),
        onStateChange: () => {},
      });

      this.countdown.setListeners({
        onUpdate: (state) => {
          CountdownView.render(state);

          if (state.isRunning) {
            CountdownView.renderFeedback("Countdown is running.", "is-running");
          }
        },
        onStateChange: (state) => {
          if (
            !state.isRunning &&
            !state.isFinished &&
            !state.canResume &&
            state.totalMs === 0
          ) {
            CountdownView.renderFeedback("Waiting for a countdown.");
          }

          if (state.canResume) {
            CountdownView.renderFeedback("Countdown paused. Ready to resume.");
          }
        },
        onFinish: () => {
          CountdownView.renderFeedback(
            "Time is up. Countdown finished successfully.",
            "is-finished",
          );
        },
      });
    }

    bindEvents() {
      dom.modeTabs.forEach((tab) => {
        tab.addEventListener("click", () => {
          ModeController.setMode(tab.dataset.modeTab);
        });
      });

      this.bindStopwatchEvents();
      this.bindCountdownEvents();
      this.bindCountdownInputSanitizers();
    }

    bindStopwatchEvents() {
      dom.stopwatch.startButton.addEventListener("click", () => {
        this.stopwatch.start();
      });

      dom.stopwatch.pauseButton.addEventListener("click", () => {
        this.stopwatch.pause();
      });

      dom.stopwatch.resumeButton.addEventListener("click", () => {
        this.stopwatch.resume();
      });

      dom.stopwatch.resetButton.addEventListener("click", () => {
        this.stopwatch.reset();
      });

      dom.stopwatch.lapButton.addEventListener("click", () => {
        this.stopwatch.addLap();
      });
    }

    bindCountdownEvents() {
      dom.countdown.form.addEventListener("submit", (event) => {
        event.preventDefault();

        const sanitizedValues = this.getSanitizedCountdownInputValues();
        const durationMs = InputSanitizer.durationFromParts(sanitizedValues);

        CountdownView.renderInputs(sanitizedValues);

        if (durationMs <= 0) {
          Logger.warn("Invalid input for countdown start", sanitizedValues);
          CountdownView.renderFeedback(
            "Please enter a value greater than zero.",
            "is-warning",
          );
          return;
        }

        const started = this.countdown.start(durationMs);

        if (started) {
          CountdownView.renderFeedback("Countdown started.", "is-running");
        }
      });

      dom.countdown.pauseButton.addEventListener("click", () => {
        this.countdown.pause();
      });

      dom.countdown.resumeButton.addEventListener("click", () => {
        this.countdown.resume();
      });

      dom.countdown.resetButton.addEventListener("click", () => {
        this.countdown.reset();
        CountdownView.renderInputs({ hours: 0, minutes: 0, seconds: 0 });
      });
    }

    bindCountdownInputSanitizers() {
      const inputs = [
        dom.countdown.hoursInput,
        dom.countdown.minutesInput,
        dom.countdown.secondsInput,
      ];

      inputs.forEach((input) => {
        input.addEventListener("input", () => {
          this.normalizeCountdownInput(input);
        });

        input.addEventListener("blur", () => {
          this.normalizeCountdownInput(input, true);
        });
      });
    }

    normalizeCountdownInput(input, forceDisplayValue = false) {
      const limits = {
        hours: { min: 0, max: 99 },
        minutes: { min: 0, max: 59 },
        seconds: { min: 0, max: 59 },
      };

      const config = limits[input.name];
      if (!config) {
        return;
      }

      const sanitizedValue = InputSanitizer.sanitizeInteger(
        input.value,
        config.min,
        config.max,
      );
      const shouldReplace =
        forceDisplayValue || input.value !== "" || input.value === "-";

      if (shouldReplace) {
        input.value =
          sanitizedValue === 0 && !forceDisplayValue
            ? ""
            : String(sanitizedValue);
      }
    }

    getSanitizedCountdownInputValues() {
      return InputSanitizer.sanitizeCountdownValues({
        hours: dom.countdown.hoursInput.value,
        minutes: dom.countdown.minutesInput.value,
        seconds: dom.countdown.secondsInput.value,
      });
    }

    renderInitialState() {
      StopwatchView.render(this.stopwatch.getState());
      CountdownView.render(this.countdown.getState());
      CountdownView.renderFeedback("Waiting for a countdown.");
      CountdownView.renderInputs({ hours: 0, minutes: 0, seconds: 0 });
      ModeController.setMode("stopwatch");
    }
  }

  const app = new TimerApp();
  app.init();
})();
