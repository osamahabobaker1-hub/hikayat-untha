
const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

async function main() {
  const input = path.join(
    __dirname,
    "public",
    "products-optimized",
    "product-016-2.webp"
  );

  const outputDir = path.join(
    __dirname,
    "public",
    "products-trim-test"
  );

  const output = path.join(
    outputDir,
    "product-016-2.webp"
  );

  fs.mkdirSync(outputDir, { recursive: true });

  const { data, info } = await sharp(input)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  let cropTop = 0;

  for (let y = 0; y < info.height * 0.25; y++) {
    let whitePixels = 0;

    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;

      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      if (r >= 245 && g >= 245 && b >= 245 && a >= 240) {
        whitePixels++;
      }
    }

    const whiteRatio = whitePixels / info.width;

    if (whiteRatio >= 0.98) {
      cropTop = y + 1;
    } else {
      break;
    }
  }

  if (cropTop === 0) {
    console.log("لم يتم العثور على شريط أبيض مناسب للقص.");
    return;
  }

  await sharp(input)
    .extract({
      left: 0,
      top: cropTop,
      width: info.width,
      height: info.height - cropTop,
    })
    .webp({ quality: 90 })
    .toFile(output);

  console.log("تم إنشاء صورة الاختبار بنجاح!");
  console.log("عدد البكسلات المحذوفة من الأعلى:", cropTop);
  console.log("الصورة الجديدة:", output);
}

main().catch(console.error);
