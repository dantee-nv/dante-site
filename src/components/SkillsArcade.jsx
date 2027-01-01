import React, { useEffect, useRef, useState } from "react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { createPortal } from "react-dom";

import { skillGroups as skillsData } from "../data/background";

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// stable crack paths, generated once per child block
function buildCrackPattern(label, count = 3) {
  const seed = hashString(label || "block");
  const rand = mulberry32(seed);
  const paths = [];

  for (let i = 0; i < count; i++) {
    const pts = [];

    const side = rand();
    let sx;
    let sy;

    if (side < 0.25) {
      sx = rand();
      sy = 0;
    } else if (side < 0.5) {
      sx = 1;
      sy = rand();
    } else if (side < 0.75) {
      sx = rand();
      sy = 1;
    } else {
      sx = 0;
      sy = rand();
    }

    const ex = 0.15 + rand() * 0.7;
    const ey = 0.15 + rand() * 0.7;

    const segments = 7 + Math.floor(rand() * 4);
    pts.push([sx, sy]);

    for (let s = 1; s < segments; s++) {
      const tt = s / segments;
      const px = sx + (ex - sx) * tt;
      const py = sy + (ey - sy) * tt;

      const j = 0.10;
      const jx = (rand() - 0.5) * j;
      const jy = (rand() - 0.5) * j;

      pts.push([
        Math.max(0, Math.min(1, px + jx)),
        Math.max(0, Math.min(1, py + jy)),
      ]);
    }

    pts.push([ex, ey]);
    paths.push(pts);
  }

  return paths;
}

function drawCracksStable(ctx, block, damage) {
  if (!block.crackPaths || damage <= 0) return;

  const inset = 6;
  const x0 = block.x + inset;
  const y0 = block.y + inset;
  const w = block.w - inset * 2;
  const h = block.h - inset * 2;

  const total = block.crackPaths.length;
  const scaled = Math.max(0, Math.min(total, damage * total));
  const revealCount = Math.max(0, Math.ceil(scaled));
  const partial = scaled - Math.floor(scaled);

  ctx.save();
  ctx.lineWidth = 1.6;

  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.globalAlpha = 0.18 + 0.34 * damage;

  for (let i = 0; i < revealCount; i++) {
    const pts = block.crackPaths[i];

    const maxIdx =
      i === revealCount - 1
        ? Math.max(1, Math.floor((pts.length - 1) * Math.max(0.2, partial)))
        : pts.length - 1;

    ctx.beginPath();
    ctx.moveTo(x0 + pts[0][0] * w, y0 + pts[0][1] * h);

    for (let p = 1; p <= maxIdx; p++) {
      ctx.lineTo(x0 + pts[p][0] * w, y0 + pts[p][1] * h);
    }
    ctx.stroke();
  }

  ctx.globalAlpha *= 0.65;
  ctx.strokeStyle = "rgba(0,0,0,0.60)";
  ctx.translate(0.9, 0.9);

  for (let i = 0; i < revealCount; i++) {
    const pts = block.crackPaths[i];

    const maxIdx =
      i === revealCount - 1
        ? Math.max(1, Math.floor((pts.length - 1) * Math.max(0.2, partial)))
        : pts.length - 1;

    ctx.beginPath();
    ctx.moveTo(x0 + pts[0][0] * w, y0 + pts[0][1] * h);

    for (let p = 1; p <= maxIdx; p++) {
      ctx.lineTo(x0 + pts[p][0] * w, y0 + pts[p][1] * h);
    }
    ctx.stroke();
  }

  ctx.restore();
}

function clampSingleLine(ctx, text, maxW) {
  let t = String(text);
  if (ctx.measureText(t).width <= maxW) return t;
  while (t.length > 0 && ctx.measureText(`${t}…`).width > maxW) {
    t = t.slice(0, -1);
  }
  return `${t}…`;
}

export default function SkillsArcade({ open: skillsArcadeOpen, onClose }) {
  const [, setScore] = useState(0);
  const [levelTitle, setLevelTitle] = useState(skillsData[0].title);
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  const arenaWrapRef = useRef(null);
  const canvasRef = useRef(null);
  const rafRef = useRef(0);

  const keysRef = useRef({ left: false, right: false, fire: false });

  const shipRef = useRef({
    x: 0,
    y: 0,
    w: 44,
    h: 18,
    speed: 420,
  });

  const bulletsRef = useRef([]);
  const fireCooldownRef = useRef(0);

  const blocksRef = useRef([]);
  const scoreRef = useRef(0);

  // Phase machine
  const phaseRef = useRef("boss"); // boss | children | transition | complete
  const categoryIndexRef = useRef(0);
  const advanceAtRef = useRef(0);

  // Effects and camera shake
  const effectsRef = useRef([]);
  const shakeRef = useRef({ t: 0, mag: 0 });

  const spawnBurst = (block, now) => {
    const seed = hashString(block.label || "block");
    const rand = mulberry32(seed ^ (now | 0));

    const cx = block.x + block.w / 2;
    const cy = block.y + block.h / 2;

    const parts = [];
    const count = block.isBoss ? 28 : 18;

    for (let i = 0; i < count; i++) {
      const a = rand() * Math.PI * 2;
      const sp = (block.isBoss ? 240 : 175) * (0.55 + rand() * 0.9);
      parts.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        r: block.isBoss ? 3 + rand() * 3 : 2 + rand() * 2,
      });
    }

    effectsRef.current.push({
      type: "burst",
      t: now,
      dur: block.isBoss ? 520 : 380,
      parts,
    });
  };

  const kickShake = (mag, now) => {
    shakeRef.current.t = now;
    shakeRef.current.mag = Math.max(shakeRef.current.mag, mag);
  };

  const createBossBlocks = (cw, categoryIndex) => {
    const marginX = 22;
    const top = 26;

    const w = Math.max(260, cw - marginX * 2);
    const h = 74;

    const x = (cw - w) / 2;
    const y = top;

    const maxHp = 20;

    const title = skillsData[categoryIndex]?.title || "Skills";

    return [
      {
        x,
        y,
        w,
        h,
        label: title,
        hp: maxHp,
        maxHp,
        isBoss: true,
        hitAt: 0,
      },
    ];
  };

  const createChildBlocksForCategory = (cw, ch, categoryIndex, ctx) => {
    const group = skillsData[categoryIndex];
    if (!group) return [];

    const items = group.items || [];
    const n = items.length;
    if (n === 0) return [];

    const paddingX = 22;
    const top = 26;
    const gapX = 12;
    const gapY = 10;
    const usableW = Math.max(120, cw - paddingX * 2);

    const minBlockW = cw <= 480 ? 82 : 110;
    const cols = Math.max(
      1,
      Math.min(n, Math.floor((usableW + gapX) / (minBlockW + gapX)))
    );
    const blockW = (usableW - gapX * (cols - 1)) / cols;

    const pad = 10;
    const baseFontPx = 12;
    const minFontPx = 8;
    const textMaxW = blockW - pad * 2;

    if (ctx) {
      ctx.font =
        "600 12px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
    }

    const wrapLines = (text) => {
      if (!ctx) return [String(text)];

      const words = String(text).split(" ");
      const lines = [];
      let line = "";

      for (let i = 0; i < words.length; i++) {
        const word = words[i];
        if (!word) continue;
        const next = line ? `${line} ${word}` : word;
        if (ctx.measureText(next).width <= textMaxW || !line) {
          line = next;
        } else {
          lines.push(line);
          line = word;
        }
      }
      if (line) lines.push(line);

      return lines;
    };

    const blocks = [];
    let maxH = 34;

    for (let i = 0; i < n; i++) {
      const lines = wrapLines(items[i]);
      const maxLineW = lines.reduce(
        (acc, curr) => Math.max(acc, ctx ? ctx.measureText(curr).width : 0),
        0
      );
      const shrink = maxLineW > textMaxW ? textMaxW / maxLineW : 1;
      const fontPx = Math.max(minFontPx, Math.min(baseFontPx, baseFontPx * shrink));
      const lineH = Math.max(11, Math.ceil(fontPx * 1.2));
      const h = pad + lines.length * lineH + pad;
      if (h > maxH) maxH = h;

      const row = Math.floor(i / cols);
      const col = i % cols;
      const rowCount = Math.min(cols, n - row * cols);
      const rowW = rowCount * blockW + gapX * (rowCount - 1);
      const rowStartX = (cw - rowW) / 2;

      blocks.push({
        x: rowStartX + col * (blockW + gapX),
        y: top + row * (maxH + gapY),
        w: blockW,
        h,
        label: items[i],
        lines,
        fontPx,
        lineH,
        hp: 10,
        maxHp: 10,
        isBoss: false,
        crackPaths: buildCrackPattern(items[i], 3),
        hitAt: 0,
      });
    }

    for (let i = 0; i < blocks.length; i++) {
      const row = Math.floor(i / cols);
      blocks[i].h = maxH;
      blocks[i].y = top + row * (maxH + gapY);
    }

    const maxBottom = ch * 0.62;
    const rowCount = Math.ceil(n / cols);
    const bottom = top + rowCount * maxH + (rowCount - 1) * gapY;
    if (bottom > maxBottom) {
      const shift = bottom - maxBottom;
      for (const b of blocks) b.y = Math.max(18, b.y - shift);
    }

    return blocks;
  };

  const startLevel = (idx, cw) => {
    categoryIndexRef.current = idx;
    phaseRef.current = "boss";
    advanceAtRef.current = 0;

    bulletsRef.current = [];
    fireCooldownRef.current = 0;

    blocksRef.current = createBossBlocks(cw, idx);

    effectsRef.current = [];
    shakeRef.current = { t: 0, mag: 0 };

    setLevelTitle(skillsData[idx]?.title || "Skills");
  };

  const resetGame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const cw = canvas.width / dpr;
    const ch = canvas.height / dpr;

    shipRef.current.x = cw / 2;
    shipRef.current.y = ch - shipRef.current.h / 2 - 10;

    scoreRef.current = 0;
    setScore(0);

    startLevel(0, cw);
  };

  const setControlState = (control, isPressed) => {
    keysRef.current[control] = isPressed;
  };

  const handlePress = (control, e) => {
    e.preventDefault();
    setControlState(control, true);
  };

  const handleRelease = (control, e) => {
    e.preventDefault();
    setControlState(control, false);
  };

  // Esc-to-close
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === "Escape") onCloseRef.current();
    }
    if (skillsArcadeOpen) window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [skillsArcadeOpen]);

  // Body scroll lock
  useEffect(() => {
    if (!skillsArcadeOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [skillsArcadeOpen]);

  // Keyboard controls (only when open)
  useEffect(() => {
    if (!skillsArcadeOpen) return;
    const keys = keysRef.current;

    function down(e) {
      const k = e.key;
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = true;
      if (k === "ArrowRight" || k === "d" || k === "D") keys.right = true;

      if (k === " " || k === "Spacebar") {
        keys.fire = true;
        e.preventDefault();
      }
    }

    function up(e) {
      const k = e.key;
      if (k === "ArrowLeft" || k === "a" || k === "A") keys.left = false;
      if (k === "ArrowRight" || k === "d" || k === "D") keys.right = false;

      if (k === " " || k === "Spacebar") {
        keys.fire = false;
        e.preventDefault();
      }
    }

    window.addEventListener("keydown", down, { passive: false });
    window.addEventListener("keyup", up, { passive: false });

    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      keys.left = false;
      keys.right = false;
      keys.fire = false;
    };
  }, [skillsArcadeOpen]);

  // Size canvas to container and reset
  useEffect(() => {
    if (!skillsArcadeOpen) return;

    const wrap = arenaWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const setSize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));

      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);

      canvas.style.width = `${Math.floor(rect.width)}px`;
      canvas.style.height = `${Math.floor(rect.height)}px`;
    };

    setSize();
    requestAnimationFrame(() => {
      setSize();
      resetGame();
    });

    const ro = new ResizeObserver(() => {
      setSize();
      resetGame();
    });
    ro.observe(wrap);

    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillsArcadeOpen]);

  useEffect(() => {
    if (!skillsArcadeOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let last = performance.now();

    const hitBlock = (bullet, block) => {
      return (
        bullet.x >= block.x &&
        bullet.x <= block.x + block.w &&
        bullet.y >= block.y &&
        bullet.y <= block.y + block.h
      );
    };

    const draw = (t) => {
      const dt = Math.min(0.033, (t - last) / 1000);
      last = t;

      const now = performance.now();

      const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
      const cw = canvas.width / dpr;
      const ch = canvas.height / dpr;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cw, ch);

      // screen shake
      const st = shakeRef.current.t;
      if (st) {
        const age = now - st;
        const dur = 140;
        if (age < dur) {
          const p = 1 - age / dur;
          const m = shakeRef.current.mag * p;
          const sx = (Math.random() - 0.5) * m;
          const sy = (Math.random() - 0.5) * m;
          ctx.translate(sx, sy);
        } else {
          shakeRef.current.t = 0;
          shakeRef.current.mag = 0;
        }
      }

      // auto advance between levels
      if (phaseRef.current === "transition" && advanceAtRef.current > 0) {
        if (now >= advanceAtRef.current) {
          const nextIdx = categoryIndexRef.current + 1;
          if (nextIdx < skillsData.length) {
            startLevel(nextIdx, cw);
          } else {
            phaseRef.current = "complete";
            blocksRef.current = [];
            bulletsRef.current = [];
            fireCooldownRef.current = 0;
          }
        }
      }

      const ship = shipRef.current;
      const k = keysRef.current;

      if (phaseRef.current !== "complete") {
        if (k.left) ship.x -= ship.speed * dt;
        if (k.right) ship.x += ship.speed * dt;

        const minX = ship.w / 2 + 10;
        const maxX = cw - ship.w / 2 - 10;
        ship.x = Math.max(minX, Math.min(maxX, ship.x));

        // fire
        fireCooldownRef.current = Math.max(0, fireCooldownRef.current - dt);
        if (k.fire && fireCooldownRef.current === 0) {
          if (bulletsRef.current.length < 10) {
            bulletsRef.current.push({
              x: ship.x,
              y: ship.y - 14,
              vy: -720,
              r: 3,
            });
          }
          fireCooldownRef.current = 0.12;
        }
      }

      // bullets update
      const bullets = bulletsRef.current;
      for (let i = bullets.length - 1; i >= 0; i--) {
        bullets[i].y += bullets[i].vy * dt;
        if (bullets[i].y < -40) bullets.splice(i, 1);
      }

      // collisions
      const blocks = blocksRef.current;
      let scoredThisFrame = 0;

      for (let bi = bullets.length - 1; bi >= 0; bi--) {
        const b = bullets[bi];
        let didHit = false;

        for (let wi = blocks.length - 1; wi >= 0; wi--) {
          const block = blocks[wi];
          if (!hitBlock(b, block)) continue;

          didHit = true;
          block.hp -= 1;
          block.hitAt = now;

          if (block.hp <= 0) {
            const dead = block;
            const wasBoss = !!dead.isBoss;

            // death effects
            effectsRef.current.push({
              type: "pop",
              x: dead.x,
              y: dead.y,
              w: dead.w,
              h: dead.h,
              t: now,
              dur: 180,
            });
            spawnBurst(dead, now);
            kickShake(wasBoss ? 10 : 5, now);

            blocks.splice(wi, 1);
            scoredThisFrame += wasBoss ? 150 : 25;

            if (wasBoss && phaseRef.current === "boss") {
              const idx = categoryIndexRef.current;
              blocksRef.current = createChildBlocksForCategory(cw, ch, idx, ctx);
              phaseRef.current = "children";
            }
          } else {
            scoredThisFrame += block.isBoss ? 10 : 5;
          }

          break;
        }

        if (didHit) bullets.splice(bi, 1);
      }

      if (scoredThisFrame > 0) {
        scoreRef.current += scoredThisFrame;
        setScore(scoreRef.current);
      }

      // draw blocks
      for (const block of blocksRef.current) {
        const radius = block.isBoss ? 16 : 14;

        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.strokeStyle = "rgba(255,255,255,0.24)";
        ctx.lineWidth = 1;

        roundRect(ctx, block.x, block.y, block.w, block.h, radius);
        ctx.fill();
        ctx.stroke();

        // hit flash
        const hitAge = block.hitAt ? now - block.hitAt : 9999;
        if (hitAge < 90) {
          const p = 1 - hitAge / 90;
          ctx.save();
          ctx.globalAlpha = 0.18 * p;
          ctx.fillStyle = "rgba(255,255,255,0.95)";
          roundRect(
            ctx,
            block.x + 2,
            block.y + 2,
            block.w - 4,
            block.h - 4,
            Math.max(0, radius - 2)
          );
          ctx.fill();
          ctx.restore();
        }

        const pad = 10;

        if (block.isBoss) {
          ctx.fillStyle = "rgba(255,255,255,0.92)";
          ctx.font =
            "700 15px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";

          const titleMaxW = block.w - pad * 2;
          const title = clampSingleLine(ctx, block.label, titleMaxW);
          ctx.fillText(title, block.x + pad, block.y + 28);

          const barH = 8;
          const barX = block.x + pad;
          const barY = block.y + block.h - pad - barH;
          const barW = block.w - pad * 2;

          ctx.fillStyle = "rgba(255,255,255,0.10)";
          roundRect(ctx, barX, barY, barW, barH, 6);
          ctx.fill();

          const pct = Math.max(0, Math.min(1, block.hp / block.maxHp));
          ctx.fillStyle = "rgba(255,255,255,0.32)";
          roundRect(ctx, barX, barY, barW * pct, barH, 6);
          ctx.fill();

          ctx.fillStyle = "rgba(255,255,255,0.70)";
          ctx.font =
            "600 12px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
          ctx.fillText(
            `HP ${block.hp}/${block.maxHp}`,
            block.x + pad,
            block.y + 48
          );
        } else {
          const damage = block.maxHp ? 1 - block.hp / block.maxHp : 0;
          drawCracksStable(ctx, block, damage);

          ctx.fillStyle = "rgba(255,255,255,0.90)";
          const textPx = block.fontPx || 12;
          ctx.font =
            `600 ${textPx}px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial`;

          const lines =
            block.lines && block.lines.length ? block.lines : [block.label];
          const lineH = block.lineH || 14;
          const textH = lines.length * lineH;

          let ty = block.y + (block.h - textH) / 2 + lineH - 2;
          for (let i = 0; i < lines.length; i++) {
            ctx.fillText(lines[i], block.x + pad, ty + i * lineH);
          }
        }
      }

      // effects update and draw
      const fx = effectsRef.current;
      for (let i = fx.length - 1; i >= 0; i--) {
        const e = fx[i];
        const age = now - e.t;
        const p = Math.max(0, Math.min(1, age / e.dur));

        if (p >= 1) {
          fx.splice(i, 1);
          continue;
        }

        if (e.type === "pop") {
          const scale = 1 + 0.10 * Math.sin(p * Math.PI);
          const alpha = (1 - p) * 0.40;

          const cx = e.x + e.w / 2;
          const cy = e.y + e.h / 2;
          const w = e.w * scale;
          const h = e.h * scale;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.strokeStyle = "rgba(255,255,255,0.90)";
          ctx.lineWidth = 2;

          roundRect(ctx, cx - w / 2, cy - h / 2, w, h, 14);
          ctx.stroke();
          ctx.restore();
        }

        if (e.type === "burst") {
          ctx.save();
          ctx.globalAlpha = (1 - p) * 0.90;
          ctx.fillStyle = "rgba(255,255,255,0.85)";

          for (let k2 = 0; k2 < e.parts.length; k2++) {
            const part = e.parts[k2];
            const tt = age / 1000;
            const gy = 540;

            const px = part.x + part.vx * tt;
            const py = part.y + part.vy * tt + gy * tt * tt * 0.5;

            ctx.beginPath();
            ctx.arc(px, py, part.r * (1 - p * 0.25), 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.restore();
        }
      }

      // draw ship and bullets even during transition
      if (phaseRef.current !== "complete") {
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath();
        ctx.moveTo(ship.x, ship.y - ship.h);
        ctx.lineTo(ship.x - ship.w / 2, ship.y + ship.h / 2);
        ctx.lineTo(ship.x + ship.w / 2, ship.y + ship.h / 2);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillRect(ship.x - ship.w / 4, ship.y + ship.h / 2, ship.w / 2, 3);

        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (let i = 0; i < bullets.length; i++) {
          ctx.beginPath();
          ctx.arc(bullets[i].x, bullets[i].y, bullets[i].r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Level completion detection
      if (blocksRef.current.length === 0 && phaseRef.current === "children") {
        phaseRef.current = "transition";
        advanceAtRef.current = now + 900;
      }

      // transition message
      if (phaseRef.current === "transition") {
        const nextIdx = categoryIndexRef.current + 1;
        const nextTitle =
          nextIdx < skillsData.length ? skillsData[nextIdx].title : "Complete";

        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.font =
          "700 20px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
        const msg = nextIdx < skillsData.length ? "Skill cleared" : "All skills cleared";
        const tw = ctx.measureText(msg).width;
        ctx.fillText(msg, (cw - tw) / 2, ch * 0.52);

        ctx.fillStyle = "rgba(255,255,255,0.70)";
        ctx.font =
          "600 14px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
        const msg2 =
          nextIdx < skillsData.length ? `Next: ${nextTitle}` : "Hit Reset to replay";
        const tw2 = ctx.measureText(msg2).width;
        ctx.fillText(msg2, (cw - tw2) / 2, ch * 0.52 + 26);
      }

      // complete message
      if (phaseRef.current === "complete") {
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.font =
          "800 22px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
        const msg = "All skills cleared";
        const tw = ctx.measureText(msg).width;
        ctx.fillText(msg, (cw - tw) / 2, ch * 0.55);

        ctx.fillStyle = "rgba(255,255,255,0.70)";
        ctx.font =
          "600 14px system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial";
        const msg2 = "Hit Reset to replay";
        const tw2 = ctx.measureText(msg2).width;
        ctx.fillText(msg2, (cw - tw2) / 2, ch * 0.55 + 26);
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skillsArcadeOpen, skillsData]);

  const arcadePortal = skillsArcadeOpen
    ? createPortal(
        <AnimatePresence>
          <Motion.div
            className="arcade-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onClose()}
          >
            <Motion.div
              className="arcade-modal"
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              ref={dialogRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="Skills arcade"
            >
              <div className="arcade-header">
                <div className="arcade-title">Skills Challenge</div>
                <button
                  type="button"
                  className="arcade-close"
                  onClick={() => onClose()}
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>

              <div className="arcade-body">
                <div className="arcade-hud">
                  <div className="arcade-hint">
                    Skill: {levelTitle} • A/D or ←/→ move • Space shoot
                  </div>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={resetGame}
                    style={{ color: "rgba(255,255,255,0.95)" }}
                  >
                    Reset
                  </button>
                </div>

                <div className="arcade-arena" ref={arenaWrapRef}>
                  <canvas ref={canvasRef} className="arcade-canvas" />
                </div>

                <div className="arcade-touch-controls">
                  <button
                    type="button"
                    className="arcade-touch-btn"
                    aria-label="Move left"
                    onPointerDown={(e) => handlePress("left", e)}
                    onPointerUp={(e) => handleRelease("left", e)}
                    onPointerCancel={(e) => handleRelease("left", e)}
                    onPointerLeave={(e) => handleRelease("left", e)}
                  >
                    Left
                  </button>
                  <button
                    type="button"
                    className="arcade-touch-btn fire"
                    aria-label="Fire"
                    onPointerDown={(e) => handlePress("fire", e)}
                    onPointerUp={(e) => handleRelease("fire", e)}
                    onPointerCancel={(e) => handleRelease("fire", e)}
                    onPointerLeave={(e) => handleRelease("fire", e)}
                  >
                    Fire
                  </button>
                  <button
                    type="button"
                    className="arcade-touch-btn"
                    aria-label="Move right"
                    onPointerDown={(e) => handlePress("right", e)}
                    onPointerUp={(e) => handleRelease("right", e)}
                    onPointerCancel={(e) => handleRelease("right", e)}
                    onPointerLeave={(e) => handleRelease("right", e)}
                  >
                    Right
                  </button>
                </div>
              </div>
            </Motion.div>
          </Motion.div>
        </AnimatePresence>,
        document.body
      )
    : null;

  // Move focus into the dialog, keep Tab inside it, and restore focus on close.
  // Focus the dialog itself (not a button) so Space keeps meaning "shoot".
  useEffect(() => {
    if (!skillsArcadeOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const focusTimer = setTimeout(() => dialogRef.current?.focus(), 0);

    const trapTab = (event) => {
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = dialogRef.current.querySelectorAll("button:not([disabled]), [href], input, select, textarea");
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", trapTab);

    return () => {
      clearTimeout(focusTimer);
      document.removeEventListener("keydown", trapTab);
      previouslyFocused?.focus?.();
    };
  }, [skillsArcadeOpen]);

  return arcadePortal;
}
