
const sharp = require("sharp");
const path = require("path");
const fs = require("fs");

const files = [
  "product-105-2.png",
  "product-048-2.png",
  "product-106-2.png",
  "product-075-1.png",
  "product-107-4.png",
];

async function main() {
  const inputDir = path.join(__dirname, "public", "products");
  const outputDir = path.join(__dirname, "public", "products-review");

  fs.mkdirSync(outputDir, { recursive: true });

  for (const file of files) {
    const input = path.join(inputDir, file);
    const output = path.join(
      outputDir,
      file.replace(/\.[^.]+$/, ".webp")
    );

    if (!fs.existsSync(input)) {
      console.log("الصورة غير موجودة:", file);
      continue;
    }

    const metadata = await sharp(input).metadata();

    await sharp(input)
      .rotate()
      .resize({
        width: 700,
        height: 900,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 90 })
      .toFile(output);

    console.log("\nالصورة:", file);
    console.log("الأبعاد:", metadata.width, "×", metadata.height);
    console.log("نسخة المعاينة:", output);
  }

  console.log("\nانتهى تجهيز الصور الخمس للمراجعة.");
}

main().catch(console.error);
