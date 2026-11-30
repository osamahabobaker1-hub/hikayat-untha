
const sharp = require("sharp");
const path = require("path");

const files = [
  "product-001-1.png",
  "product-003-1.png",
  "product-005-1.png",
  "product-005-3.png",
  "product-008-3.png",
];

async function inspect(file) {
  const input = path.join(__dirname, "public", "products", file);

  const { data, info } = await sharp(input)
    .resize(120, 160, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const { width, height, channels } = info;

  function pixel(x, y) {
    const i = (y * width + x) * channels;
    return [data[i], data[i + 1], data[i + 2]];
  }

  function rowDifference(y) {
    let total = 0;
    for (let x = 0; x < width; x++) {
      const a = pixel(x, y);
      const b = pixel(x, y + 1);
      for (let c = 0; c < 3; c++) {
        total += Math.abs(a[c] - b[c]);
      }
    }
    return total / (width * 3);
  }

  function columnDifference(x) {
    let total = 0;
    for (let y = 0; y < height; y++) {
      const a = pixel(x, y);
      const b = pixel(x + 1, y);
      for (let c = 0; c < 3; c++) {
        total += Math.abs(a[c] - b[c]);
      }
    }
    return total / (height * 3);
  }

  function average(values) {
    return (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2);
  }

  function scanRows(start, end, step) {
    const results = [];
    for (let y = start; y < end; y += step) {
      results.push(rowDifference(y));
    }
    return average(results);
  }

  function scanColumns(start, end, step) {
    const results = [];
    for (let x = start; x < end; x += step) {
      results.push(columnDifference(x));
    }
    return average(results);
  }

  console.log("\n==============================");
  console.log("الصورة:", file);
  console.log("الأبعاد الأصلية:", (await sharp(input).metadata()).width,
    "×", (await sharp(input).metadata()).height);

  console.log("الأعلى:", scanRows(0, 40, 2));
  console.log("الأسفل:", scanRows(120, 158, 2));
  console.log("اليسار:", scanColumns(0, 40, 2));
  console.log("اليمين:", scanColumns(80, 118, 2));
}

async function main() {
  for (const file of files) {
    await inspect(file);
  }
}

main().catch(console.error);
