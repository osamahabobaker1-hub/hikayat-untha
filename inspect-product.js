
const sharp = require("sharp");
const path = require("path");

async function main() {
  const input = path.join(
    __dirname,
    "public",
    "products",
    "product-048-2.png"
  );

  const { data, info } = await sharp(input)
    .rotate()
    .resize(200, 280, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  // تقدير لون الخلفية من زوايا الصورة
  const corners = [
    [0, 0],
    [width - 1, 0],
    [0, height - 1],
    [width - 1, height - 1],
  ];

  function pixel(x, y) {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  }

  const background = [0, 0, 0];

  for (const [x, y] of corners) {
    const p = pixel(x, y);
    for (let c = 0; c < 3; c++) background[c] += p[c] / 4;
  }

  let minX = width;
  let minY = height;
  let maxX = 0;
  let maxY = 0;
  let found = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const p = pixel(x, y);
      const distance = Math.sqrt(
        p.reduce((sum, v, c) => sum + (v - background[c]) ** 2, 0)
      );

      if (distance > 60) {
        minX = Math.min(minX, x);
        minY = Math.min(minY, y);
        maxX = Math.max(maxX, x);
        maxY = Math.max(maxY, y);
        found++;
      }
    }
  }

  console.log("لون الخلفية التقريبي:", background.map(Math.round));
  console.log("عدد النقاط المختلفة:", found);

  if (found) {
    console.log("حدود المنطقة المكتشفة:");
    console.log({
      left: minX,
      top: minY,
      right: maxX,
      bottom: maxY,
    });
  }
}

main().catch(console.error);
