const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const inputDir = path.join(__dirname, "public", "products-optimized");
const outputDir = path.join(__dirname, "contact-sheets");

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const files = fs.readdirSync(inputDir)
    .filter(file => /\.(webp|jpg|jpeg|png)$/i.test(file))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

  const columns = 5;
  const cellWidth = 220;
  const cellHeight = 270;
  const perSheet = 30;

  for (let start = 0; start < files.length; start += perSheet) {
    const batch = files.slice(start, start + perSheet);
    const rows = Math.ceil(batch.length / columns);

    const composites = [];

    for (let i = 0; i < batch.length; i++) {
      const file = batch[i];
      const number = start + i + 1;

      const image = await sharp(path.join(inputDir, file))
        .resize(200, 220, { fit: "contain", background: "#eeeeeb" })
        .png()
        .toBuffer();

      const label = Buffer.from(
        `<svg width="${cellWidth}" height="40">
          <rect width="100%" height="100%" fill="white"/>
          <text x="10" y="27" font-size="16" fill="black">${number} - ${file}</text>
        </svg>`
      );

      const x = (i % columns) * cellWidth;
      const y = Math.floor(i / columns) * cellHeight;

      composites.push({ input: image, left: x + 10, top: y + 5 });
      composites.push({ input: label, left: x, top: y + 225 });
    }

    await sharp({
      create: {
        width: columns * cellWidth,
        height: rows * cellHeight,
        channels: 3,
        background: "#eeeeeb"
      }
    })
      .composite(composites)
      .jpeg({ quality: 85 })
      .toFile(path.join(outputDir, `sheet-${Math.floor(start / perSheet) + 1}.jpg`));
  }

  console.log(`تم إنشاء ${Math.ceil(files.length / perSheet)} لوحة لعدد ${files.length} صورة.`);
}

main().catch(console.error);