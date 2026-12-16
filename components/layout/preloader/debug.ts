// ?loader=debug only. Loaded on demand, so visitors never download it.
import { EMBLEM, WORDMARK } from "./anchors";
import { smoothPath } from "./transforms";

type Anchored = {
  head: { x: number; y: number };
  star: { x: number; y: number };
};

function annotate(box: Element, logo: Anchored, shape: string, size: string) {
  const layer = document.createElement("div");
  const cross = ({ x, y }: { x: number; y: number }) =>
    `<i style="position:absolute;left:${x * 100}%;top:${y * 100}%;width:25px;height:25px;margin:-12px;background:linear-gradient(red,red) 50%/1px 100% no-repeat,linear-gradient(red,red) 50%/100% 1px no-repeat"></i>`;

  layer.style.cssText = "position:absolute;inset:0;outline:1px dashed magenta";
  layer.innerHTML =
    cross(logo.head) +
    cross(logo.star) +
    `<svg viewBox="0 0 ${size}" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible;fill:none;stroke:lime;stroke-width:1">${shape}</svg>`;
  for (const element of layer.querySelectorAll("svg *"))
    element.setAttribute("vector-effect", "non-scaling-stroke");
  box.append(layer);
  return layer;
}

export function mountDebug(root: HTMLElement, tl: gsap.core.Timeline) {
  const added: Element[] = [
    annotate(
      root.querySelector('[data-pl="emblem"]')!,
      EMBLEM,
      `<polygon points="${EMBLEM.staircaseRegion.map(([x, y]) => `${x * 100},${y * 100}`).join(" ")}"/>`,
      "100 100",
    ),
    annotate(
      root.querySelector('[data-pl="word"]')!,
      WORDMARK,
      `<path d="${smoothPath(WORDMARK.swooshPath, 1600, 533)}"/>`,
      "1600 533",
    ),
  ];

  const panel = document.createElement("div");
  panel.style.cssText =
    "position:fixed;left:16px;right:16px;bottom:76px;z-index:101;display:flex;gap:12px;font:12px monospace;color:#032778";
  panel.innerHTML = `<button type="button">play/pause</button><input type="range" aria-label="Timeline" min="0" max="1" step="0.001" style="flex:1"><output style="width:8ch"></output>`;
  document.body.append(panel);
  added.push(panel);

  const [button, range, output] = [...panel.children] as [
    HTMLButtonElement,
    HTMLInputElement,
    HTMLOutputElement,
  ];
  button.onclick = () => tl.paused(!tl.paused());
  range.oninput = () => tl.pause().progress(Number(range.value));

  let frame = 0;
  const update = () => {
    range.value = String(tl.progress());
    output.textContent = `${tl.time().toFixed(2)}s`;
    frame = requestAnimationFrame(update);
  };
  update();

  return () => {
    cancelAnimationFrame(frame);
    for (const element of added) element.remove();
  };
}
