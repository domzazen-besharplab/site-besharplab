/* ===== Zoom et déplacement dans les fractals ===== */
function activerZoomFractal(zone) {
  zone.querySelectorAll("svg.fractale:not([data-zoom])").forEach((svg) => {
    svg.setAttribute("data-zoom", "1");
    svg.style.touchAction = "none";
    svg.style.cursor = "grab";
    const b = svg.viewBox.baseVal;
    const def = { x: b.x, y: b.y, w: b.width, h: b.height };
    const vb = { x: b.x, y: b.y, w: b.width, h: b.height };
    const apply = () => svg.setAttribute("viewBox", vb.x + " " + vb.y + " " + vb.w + " " + vb.h);
    svg._fz = { vb, def, apply };
    const zoomSur = (fx, fy, k) => {
      const nw = Math.min(def.w, Math.max(def.w / 8, vb.w * k));
      const r = nw / vb.w;
      vb.x = fx - (fx - vb.x) * r;
      vb.y = fy - (fy - vb.y) * r;
      vb.w = nw; vb.h = vb.h * r;
      apply();
    };
    svg.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = svg.getBoundingClientRect();
      zoomSur(vb.x + (e.clientX - r.left) / r.width * vb.w, vb.y + (e.clientY - r.top) / r.height * vb.h, e.deltaY > 0 ? 1.2 : 1 / 1.2);
    }, { passive: false });
    let dep = null, deplace = false;
    svg.addEventListener("pointerdown", (e) => { const interactif = e.target.closest && e.target.closest("g.met"); dep = interactif ? null : { px: e.clientX, py: e.clientY, vx: vb.x, vy: vb.y }; deplace = false; if (!interactif) { try { svg.setPointerCapture(e.pointerId); } catch (er) {} svg.style.cursor = "grabbing"; } });
    svg.addEventListener("pointermove", (e) => {
      if (!dep) return;
      if (Math.abs(e.clientX - dep.px) + Math.abs(e.clientY - dep.py) > 6) deplace = true;
      if (deplace) {
        const r = svg.getBoundingClientRect();
        vb.x = dep.vx - (e.clientX - dep.px) / r.width * vb.w;
        vb.y = dep.vy - (e.clientY - dep.py) / r.height * vb.h;
        apply();
      }
    });
    const fin = () => { dep = null; svg.style.cursor = "grab"; };
    svg.addEventListener("pointerup", fin);
    svg.addEventListener("pointercancel", fin);
    svg.addEventListener("click", (e) => { if (deplace) { e.stopPropagation(); e.preventDefault(); deplace = false; } }, true);
    const wrap = document.createElement("div");
    wrap.style.position = "relative";
    svg.parentNode.insertBefore(wrap, svg);
    wrap.appendChild(svg);
    const ctrl = document.createElement("div");
    ctrl.style.cssText = "position:absolute;top:8px;right:8px;display:flex;gap:5px;flex-wrap:wrap";
    ctrl.innerHTML = '<button class="btn" data-fz="plus" title="Zoomer (molette aussi)">＋</button><button class="btn" data-fz="moins" title="Dézoomer">−</button><button class="btn" data-fz="raz" title="Vue initiale">⟲</button>';
    wrap.appendChild(ctrl);
    ctrl.querySelectorAll("[data-fz]").forEach((bt) => bt.addEventListener("click", (e) => {
      e.stopPropagation();
      if (bt.dataset.fz === "plus") zoomSur(vb.x + vb.w / 2, vb.y + vb.h / 2, 1 / 1.35);
      else if (bt.dataset.fz === "moins") zoomSur(vb.x + vb.w / 2, vb.y + vb.h / 2, 1.35);
      else { Object.assign(vb, def); apply(); }
    }));
  });
}

