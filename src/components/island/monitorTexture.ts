import * as THREE from "three";

export function createMonitorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  // Base screen
  ctx.fillStyle = "#0d1117";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Editor chrome
  ctx.fillStyle = "#151c25";
  ctx.fillRect(0, 0, canvas.width, 48);
  ctx.fillStyle = "#0f141b";
  ctx.fillRect(0, 48, 148, canvas.height - 48);
  ctx.fillStyle = "#1f2a35";
  ctx.fillRect(147, 48, 1, canvas.height - 48);

  const dots = ["#d9856c", "#d9ae72", "#7f9f8b"];
  dots.forEach((color, index) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(28 + index * 24, 24, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#5f6b78";
  ctx.font = "500 17px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillText("portfolio.ts", 108, 29);

  // Sidebar file list
  for (let i = 0; i < 11; i++) {
    ctx.fillStyle = i === 2 ? "#d8a36a" : "#3c4856";
    const width = i === 2 ? 72 : 66 + ((i * 17) % 44);
    ctx.fillRect(24, 84 + i * 30, width, 6);
  }

  // Code gutter + lines
  const codeX = 190;
  const baseY = 100;
  const lineHeight = 32;
  ctx.font = "500 22px ui-monospace, SFMono-Regular, Consolas, monospace";

  const lines: Array<Array<{ text: string; color: string }>> = [
    [
      { text: "const", color: "#c792ea" },
      { text: " desk ", color: "#d8dee9" },
      { text: "=", color: "#89ddff" },
      { text: " {", color: "#d8dee9" },
    ],
    [
      { text: "  engineer: ", color: "#a7b4c2" },
      { text: "\"Sean Cabahug\"", color: "#d9ae72" },
      { text: ",", color: "#a7b4c2" },
    ],
    [
      { text: "  role: ", color: "#a7b4c2" },
      { text: "\"Software Engineer\"", color: "#d9ae72" },
      { text: ",", color: "#a7b4c2" },
    ],
    [
      { text: "  stack: ", color: "#a7b4c2" },
      { text: "[", color: "#89ddff" },
      { text: "\"TypeScript\"", color: "#d9ae72" },
      { text: ", ", color: "#d8dee9" },
      { text: "\"React\"", color: "#d9ae72" },
      { text: ", ", color: "#d8dee9" },
      { text: "\"Rust\"", color: "#d9ae72" },
      { text: "],", color: "#89ddff" },
    ],
    [
      { text: "  focus: ", color: "#a7b4c2" },
      { text: "\"thoughtful web experiences\"", color: "#8fae8b" },
      { text: ",", color: "#a7b4c2" },
    ],
    [
      { text: "  location: ", color: "#a7b4c2" },
      { text: "\"Arizona\"", color: "#d9ae72" },
      { text: ",", color: "#a7b4c2" },
    ],
    [{ text: "};", color: "#d8dee9" }],
    [],
    [{ text: "// always building", color: "#4f5d6b" }],
    [
      { text: "export ", color: "#c792ea" },
      { text: "default", color: "#c792ea" },
      { text: " desk", color: "#d8dee9" },
      { text: ";", color: "#a7b4c2" },
    ],
  ];

  lines.forEach((line, index) => {
    const y = baseY + index * lineHeight;
    ctx.fillStyle = "#334050";
    ctx.font = "500 17px ui-monospace, SFMono-Regular, Consolas, monospace";
    ctx.fillText(String(index + 1).padStart(2, " "), 168, y + 2);
    let x = codeX;
    ctx.font = "500 22px ui-monospace, SFMono-Regular, Consolas, monospace";
    line.forEach((segment) => {
      ctx.fillStyle = segment.color;
      ctx.fillText(segment.text, x, y);
      x += ctx.measureText(segment.text).width;
    });
  });

  // Warm terminal prompt at the bottom
  ctx.fillStyle = "#151c25";
  ctx.fillRect(148, 510, canvas.width - 148, 1);
  ctx.font = "500 19px ui-monospace, SFMono-Regular, Consolas, monospace";
  ctx.fillStyle = "#d9856c";
  ctx.fillText("sean@desk", 190, 560);
  ctx.fillStyle = "#5f6b78";
  ctx.fillText(":", 316, 560);
  ctx.fillStyle = "#89ddff";
  ctx.fillText("~", 330, 560);
  ctx.fillStyle = "#d8dee9";
  ctx.fillText("$ npm run build", 356, 560);
  ctx.fillStyle = "#6f8f7d";
  ctx.fillText("✓ ready", 190, 598);

  // Restrained screen falloff/glare
  const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  gradient.addColorStop(0, "rgba(255, 255, 255, 0.035)");
  gradient.addColorStop(0.45, "rgba(255, 255, 255, 0)");
  gradient.addColorStop(1, "rgba(0, 0, 0, 0.18)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}
