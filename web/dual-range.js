/* Dual-thumb range slider — pointer-driven (visual thumbs are the hit targets). */
(() => {
  const THUMB = 16;

  function clamp(n, lo, hi) {
    return Math.min(hi, Math.max(lo, n));
  }

  function snap(n, step) {
    if (!step) return n;
    const inv = 1 / step;
    return Math.round(n * inv) / inv;
  }

  /**
   * @param {HTMLElement} el
   * @param {{ min:number, max:number, step?:number, from:number, to:number, onInput?:(from:number,to:number)=>void }} opts
   */
  function mountDualRange(el, opts) {
    if (!el) return null;

    let min = Number(opts.min);
    let max = Number(opts.max);
    let step = Number(opts.step) || 1;
    let from = clamp(snap(Number(opts.from), step), min, max);
    let to = clamp(snap(Number(opts.to), step), min, max);
    if (from > to) [from, to] = [to, from];

    let active = null; // "from" | "to" | null
    let dragging = false;

    el.classList.add("range-2");
    el.innerHTML = `
      <div class="range-2-track" data-track="1">
        <div class="range-2-rail" aria-hidden="true"></div>
        <div class="range-2-fill" aria-hidden="true"></div>
        <button type="button" class="range-2-thumb range-2-thumb-from" data-thumb="from" role="slider" aria-label="Range start"></button>
        <button type="button" class="range-2-thumb range-2-thumb-to" data-thumb="to" role="slider" aria-label="Range end"></button>
      </div>
    `;

    const track = el.querySelector(".range-2-track");
    const fill = el.querySelector(".range-2-fill");
    const thumbFrom = el.querySelector(".range-2-thumb-from");
    const thumbTo = el.querySelector(".range-2-thumb-to");

    function trackWidth() {
      return track?.clientWidth || el.clientWidth || 196;
    }

    function valueToX(value) {
      const span = max - min || 1;
      const t = (value - min) / span;
      const w = trackWidth();
      const usable = Math.max(0, w - THUMB);
      return THUMB / 2 + t * usable;
    }

    function xToValue(clientX) {
      const rect = track.getBoundingClientRect();
      const w = rect.width || trackWidth();
      const usable = Math.max(0, w - THUMB);
      const x = clamp(clientX - rect.left, THUMB / 2, w - THUMB / 2);
      const t = usable > 0 ? (x - THUMB / 2) / usable : 0;
      return clamp(snap(min + t * (max - min), step), min, max);
    }

    function paint() {
      const x0 = valueToX(from);
      const x1 = valueToX(to);
      fill.style.left = `${x0}px`;
      fill.style.width = `${Math.max(0, x1 - x0)}px`;
      thumbFrom.style.left = `${x0}px`;
      thumbTo.style.left = `${x1}px`;
      thumbFrom.setAttribute("aria-valuemin", String(min));
      thumbFrom.setAttribute("aria-valuemax", String(to));
      thumbFrom.setAttribute("aria-valuenow", String(from));
      thumbTo.setAttribute("aria-valuemin", String(from));
      thumbTo.setAttribute("aria-valuemax", String(max));
      thumbTo.setAttribute("aria-valuenow", String(to));
      // Keep the active / nearer-end thumb on top when they meet
      thumbFrom.style.zIndex = active === "from" || from >= to - step ? "4" : "3";
      thumbTo.style.zIndex = active === "to" || to <= from + step ? "4" : "3";
    }

    function emit() {
      opts.onInput?.(from, to);
    }

    function setFrom(v, { silent = false } = {}) {
      from = clamp(snap(v, step), min, to);
      paint();
      if (!silent) emit();
    }

    function setTo(v, { silent = false } = {}) {
      to = clamp(snap(v, step), from, max);
      paint();
      if (!silent) emit();
    }

    function pickThumb(clientX) {
      const x = clientX - track.getBoundingClientRect().left;
      const dFrom = Math.abs(x - valueToX(from));
      const dTo = Math.abs(x - valueToX(to));
      // Prefer the end that is not already at the extreme when distances tie near a wall
      if (dFrom === dTo) return from > min && to === max ? "from" : "to";
      return dFrom < dTo ? "from" : "to";
    }

    function onPointerDown(event) {
      if (event.button != null && event.button !== 0) return;
      const thumb = event.target?.closest?.("[data-thumb]");
      active = thumb?.dataset?.thumb || pickThumb(event.clientX);
      dragging = true;
      el.classList.add("is-dragging");
      track.setPointerCapture?.(event.pointerId);
      event.preventDefault();
      const v = xToValue(event.clientX);
      if (active === "from") setFrom(v);
      else setTo(v);
      paint();
    }

    function onPointerMove(event) {
      if (!dragging || !active) return;
      const v = xToValue(event.clientX);
      if (active === "from") setFrom(v);
      else setTo(v);
    }

    function onPointerUp(event) {
      if (!dragging) return;
      dragging = false;
      active = null;
      el.classList.remove("is-dragging");
      try {
        track.releasePointerCapture?.(event.pointerId);
      } catch (_) {
        /* ignore */
      }
      paint();
    }

    function onKey(event, which) {
      let next = which === "from" ? from : to;
      if (event.key === "ArrowLeft" || event.key === "ArrowDown") next -= step;
      else if (event.key === "ArrowRight" || event.key === "ArrowUp") next += step;
      else if (event.key === "Home") next = which === "from" ? min : from;
      else if (event.key === "End") next = which === "from" ? to : max;
      else if (event.key === "PageDown") next -= step * 5;
      else if (event.key === "PageUp") next += step * 5;
      else return;
      event.preventDefault();
      if (which === "from") setFrom(next);
      else setTo(next);
    }

    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerUp);
    thumbFrom.addEventListener("keydown", (e) => onKey(e, "from"));
    thumbTo.addEventListener("keydown", (e) => onKey(e, "to"));
    window.addEventListener("resize", paint);

    paint();

    return {
      get: () => ({ from, to, min, max, step }),
      set: (nextFrom, nextTo) => {
        from = clamp(snap(Number(nextFrom), step), min, max);
        to = clamp(snap(Number(nextTo), step), min, max);
        if (from > to) [from, to] = [to, from];
        paint();
      },
      setBounds: (nextMin, nextMax, { reset = false } = {}) => {
        min = Number(nextMin);
        max = Number(nextMax);
        if (min > max) [min, max] = [max, min];
        if (reset) {
          from = min;
          to = max;
        } else {
          from = clamp(from, min, max);
          to = clamp(to, min, max);
          if (from > to) [from, to] = [min, max];
        }
        paint();
      },
      el,
      paint,
    };
  }

  /** Price band from meta.prices (£m), snapped to 0.5. */
  function priceBounds(prices) {
    const vals = Object.values(prices || {})
      .map(Number)
      .filter((n) => Number.isFinite(n) && n > 0);
    if (!vals.length) return { min: 4, max: 16 };
    const lo = Math.floor(Math.min(...vals) * 2) / 2;
    const hi = Math.ceil(Math.max(...vals) * 2) / 2;
    return { min: lo, max: Math.max(hi, lo + 0.5) };
  }

  window.mountDualRange = mountDualRange;
  window.priceBounds = priceBounds;
})();
