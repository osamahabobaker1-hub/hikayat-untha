
const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const inputDir = path.join(__dirname, "public", "products");
const outputDir = path.join(
  __dirname,
  "public",
  "products-optimized"
);

async function main() {
  fs.mkdirSync(outputDir, { recursive: true });

  const files = fs
    .readdirSync(inputDir)
    .filter((file) => /\.(png|jpe?g|webp)$/i.test(file));

  let completed = 0;
  let failed = 0;

  for (const file of files) {
    try {
      const inputPath = path.join(inputDir, file);
      const outputName = path.parse(file).name + ".webp";
      const outputPath = path.join(outputDir, outputName);

      await sharp(inputPath)
        .rotate()
        .webp({ quality: 82, effort: 5 })
        .toFile(outputPath);

      completed++;
      console.log(`تم: ${file} (${completed}/${files.length})`);
    } catch (error) {
      failed++;
      console.error(`فشل: ${file}`, error.message);
    }
  }

  console.log("\nانتهت المعالجة");
  console.log("نجحت:", completed);
  console.log("فشلت:", failed);
  console.log("المجلد:", outputDir);
}

main().catch(console.error);
