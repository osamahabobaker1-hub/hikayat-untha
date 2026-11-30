
const sharp = require("sharp");
const path = require("path");

async function main() {
  const file = path.join(
    __dirname,
    "public",
    "products",
    "product-077-5.png"
  );

  const metadata = await sharp(file).metadata();

  const { data, info } = await sharp(file)
    .resize(100, 100, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  function rowStats(y) {
    const pixels = [];

    for (let x = 0; x < 100; x++) {
      const i = (y * 100 + x) * 3;
      pixels.push([data[i], data[i + 1], data[i + 2]]);
    }

    const avg = [0, 1, 2].map(c =>
      Math.round(pixels.reduce((s, p) => s + p[c], 0) / 100)
    );

    const similar = pixels.filter(p =>
      Math.abs(p[0] - avg[0]) < 12 &&
      Math.abs(p[1] - avg[1]) < 12 &&
      Math.abs(p[2] - avg[2]) < 12
    ).length;

    return { y, avg, similar: similar + "%" };
  }

  function colStats(x) {
    const pixels = [];

    for (let y = 0; y < 100; y++) {
      const i = (y * 100 + x) * 3;
      pixels.push([data[i], data[i + 1], data[i + 2]]);
    }

    const avg = [0, 1, 2].map(c =>
      Math.round(pixels.reduce((s, p) => s + p[c], 0) / 100)
    );

    const similar = pixels.filter(p =>
      Math.abs(p[0] - avg[0]) < 12 &&
      Math.abs(p[1] - avg[1]) < 12 &&
      Math.abs(p[2] - avg[2]) < 12
    ).length;

    return { x, avg, similar: similar + "%" };
  }

  console.log("الأبعاد الأصلية:", metadata.width, "x", metadata.height);
  console.log("\nفحص الصفوف:");
  for (let y = 0; y < 100; y += 5) {
    console.log(rowStats(y));
  }

  console.log("\nفحص الأعمدة:");
  for (let x = 0; x < 100; x += 5) {
    console.log(colStats(x));
  }
}

main().catch(console.error);
