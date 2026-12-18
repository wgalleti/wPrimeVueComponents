/**
 * Fichario: a card-catalogue cabinet of four drawers on a plinth, one drawer
 * ajar at rest. The pointer's height on the drawer fronts picks a drawer; it
 * slides out on the 700ms lift curve and shows its cards standing in it; its
 * neighbours come out a little, the farther the less, staggered by distance. The slider is how far
 * a drawer comes out, in world units.
 *
 * The pattern: discrete items, like Riffle. Tweens, a stagger by distance, and
 * a hit test on the resting front plane, so a drawer moving under the pointer
 * cannot flip the choice.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, prism, ringAt, rings, rrect, run,
  tdone, tset, tval, tween, disposer, mk, pointer, put, register, solid,
} = HL;

const N = 4, W = 64, D = 46, M = 4, FT = 2.2, ZB = 7, DH = 16, GP = 3.5, ZT = ZB + GP + N * (DH + GP);
const AJAR = 1, AJAR_OUT = 11, OPEN = 7, FALL = [1, 0.16, 0.05], WT = 1.6, CG = 4.2, MAXC = 11, STEP = 40;
const CU0 = M + 4, CU1 = W - M - 4, TABS = [CU0 + 3, CU0 + 20, CU0 + 37], TWD = 12, CH = DH - 3.5, TH = 2.7;
const z0 = (i) => ZT - GP - (i + 1) * DH - i * GP, z1 = (i) => z0(i) + DH;

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The drawer's open box, from the face out to its front: far paths go behind the cards, near ones in front. */
function tray(P, front, outer, inner, zf, zw) {
  const iF = LR(ringAt(P, run(inner, front), zw)), oT = LR(ringAt(P, run(outer, front), zw)), oB = LR(ringAt(P, run(outer, front), zf));
  return {
    far: [poly(hull(ringAt(P, outer, zf).concat(ringAt(P, outer, zw)))), poly(ringAt(P, inner, zw)), open(ringAt(P, run(inner, (q) => !front(q)), zf + 1))],
    near: [poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), open(oT), open(iF), open([oT[0], ...oB, oT[oT.length - 1]])],
  };
}

/** Card k from the front: its outline in its own plane, (u along x, v up from its foot), with its tab at one of three places. */
function card(k) {
  const t = TABS[k % 3];
  return fillet(
    [[CU0, 0], [CU1, 0], [CU1, CH], [t + TWD, CH], [t + TWD, CH + TH], [t, CH + TH], [t, CH], [CU0, CH]],
    [1, 1, 2, 1.2, 1.4, 1.4, 1.2, 2],
  );
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let out = value;

  // Fitted to the cabinet with the top and the bottom drawer at their furthest, so no pose leaves the frame.
  const C = Cam(45, 0.5, 1.85), FAR = D + 46 + FT;
  fit(C, [[0, 0, 0], [W, 0, 0], [0, FAR, z0(N - 1)], [W, FAR, z0(N - 1)], [0, 0, ZT + 3], [W, FAR, z1(0) + 1.2], [0, FAR, z1(0) + 1.2]], 200, 166);
  const P = proj(C), front = facing(C);
  const onFace = (ring, y) => ring.map((q) => P(q.u, y, q.v));

  const g = mk("g", {}, svg);
  const block = (x0, y0, x1, y1, r, b, za, zb) => { const [ring, inner] = rings(x0, y0, x1, y1, r, b); put(solid(g), prism(P, front, ring, inner, za, zb)); };
  block(3, 3, W - 3, D - 3, 2, 1, 0, ZB);
  block(0, 0, W, D, 3, 1.4, ZB, ZT);
  const dg = mk("g", {}, g);
  block(-1.5, -1.5, W + 1.5, D + 1.5, 3.5, 1.4, ZT, ZT + 3);

  const shapes = [];
  for (let k = 0; k < MAXC; k++) shapes.push(card(k));
  const drawers = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, dg);
    const far = ["sil", "nf", "nf lo"].map((c) => mk("path", { class: c }, grp));
    const cards = [];
    for (let k = MAXC - 1; k >= 0; k--) cards[k] = mk("path", { class: "lo" }, grp);
    const near = ["fo", "nf lo", "nf", "nf sil"].map((c) => mk("path", { class: c }, grp));
    const plate = solid(grp);
    const label = mk("path", { class: "nf lo" }, grp), pull = mk("path", { class: "nf" }, grp), cup = mk("path", { class: "nf lo" }, grp);
    const o = i === AJAR ? AJAR_OUT : 0;
    drawers.push({ i, grp, far, cards, near, plate, label, pull, cup, tw: tween(o), shown: NaN, mode: "" });
  }

  function draw(d, o) {
    if (o === d.shown) return;
    d.shown = o;
    const a = z0(d.i), b = z1(d.i), xc = W / 2, yF = D + o + FT, zf = a + 1.5, zw = b - 2.5;
    const [pr, pi] = rings(M, D + o, W - M, yF, 1.2, 0.6);
    put(d.plate, prism(P, front, pr, pi, a, b));
    d.label.setAttribute("d", poly(onFace(rrect(xc - 7, b - 6.5, xc + 7, b - 3, 1, 5), yF)));
    d.pull.setAttribute("d", poly(onFace(rrect(xc - 6, a + 3, xc + 6, a + 6.5, 1.7, 5), yF)));
    d.cup.setAttribute("d", poly(onFace(rrect(xc - 4.6, a + 4, xc + 4.6, a + 5.5, 0.7, 5), yF)));
    const mode = o < 0.6 ? "none" : o < OPEN ? "box" : "tray";
    if (mode !== d.mode) {
      d.mode = mode;
      d.far[1].setAttribute("class", mode === "box" ? "nf lo" : "nf");
      [...d.far, ...d.near, ...d.cards].forEach((el) => el.setAttribute("d", ""));
    }
    if (mode === "box") {
      const [ring, inner] = rings(M + 1.5, D, W - M - 1.5, D + o, 1.5, Math.min(1, o / 3));
      const s = prism(P, front, ring, inner, zf, zw);
      d.far[0].setAttribute("d", s.sil);
      d.far[1].setAttribute("d", s.crease);
    } else if (mode === "tray") {
      const outer = rrect(M + 1.5, D, W - M - 1.5, D + o, 1.5, 6), inner = rrect(M + 1.5 + WT, D + WT, W - M - 1.5 - WT, D + o - WT, 0.6, 6);
      const t = tray(P, front, outer, inner, zf, zw);
      t.far.forEach((p, k) => d.far[k].setAttribute("d", p));
      t.near.forEach((p, k) => d.near[k].setAttribute("d", p));
      d.cards.forEach((el, k) => {
        const yk = D + o - WT - 2.2 - k * CG;
        el.setAttribute("d", yk > D + 1.2 ? poly(shapes[k].map(([u, v]) => P(u, yk, a + 2 + v))) : "");
      });
    }
  }

  // Paint order: the drawer that sticks out furthest is nearest; on a tie, the lower one first.
  let order = "";
  function restack(now) {
    const s = drawers.slice().sort((p, q) => tval(p.tw, now) - tval(q.tw, now) || q.i - p.i);
    const key = s.map((d) => d.i).join("");
    if (key !== order) { order = key; s.forEach((d) => dg.append(d.grp)); }
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    restack(now);
    drawers.forEach((d) => { draw(d, tval(d.tw, now)); if (!tdone(d.tw, now)) moving = true; });
    return moving;
  });
  bag.add(B.unregister);

  // Hit test on the resting front plane: the pointer's height there picks a band, which never moves.
  const F0 = P(0, D + FT, 0), ex = P(1, D + FT, 0), ez = P(0, D + FT, 1);
  function hit([sx, sy]) {
    const x = (sx - F0[0]) / (ex[0] - F0[0]);
    const z = (sy - F0[1] - x * (ex[1] - F0[1])) / (ez[1] - F0[1]);
    if (x < -10 || x > W + 10 || z < ZB - 6 || z > ZT + 8) return -1;
    return clamp(Math.floor((ZT - GP / 2 - z) / (DH + GP)), 0, N - 1);
  }

  let act = -1;
  function setActive(a) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    drawers.forEach((d) => {
      const to = a < 0 ? (d.i === AJAR ? AJAR_OUT : 0) : out * (FALL[Math.abs(d.i - a)] ?? 0);
      tset(d.tw, to, now, Math.abs(d.i - from) * STEP);
      d.plate.sil.classList.toggle("hi", d.i === a);
      d.label.setAttribute("class", d.i === (a < 0 ? AJAR : a) ? "nf hi" : "nf lo");
    });
    read.textContent = a < 0 ? "rest" : "gaveta " + (a + 1);
    B.wake();
  }
  drawers[AJAR].label.setAttribute("class", "nf hi");

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { out = v; if (act >= 0) { drawers.forEach((d) => tset(d.tw, v * (FALL[Math.abs(d.i - act)] ?? 0), performance.now(), 0)); B.wake(); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "fichario",
  means: "Um fichário de quatro gavetas: a altura do ponteiro escolhe uma, que desliza para fora e mostra as fichas.",
  rules: [1, 2, 5, 8, 10],
  range: [26, 36, 46],
  tour: [[199, 125], [199, 188], [199, 219], null],
  mount,
});
