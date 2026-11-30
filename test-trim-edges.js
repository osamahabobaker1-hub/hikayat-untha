const sharp = require("sharp");
const path = require("path");

async function main() {
  const input = path.join(
    __dirname,
    "public",
    "products-trim-test",
    "product-077-5-final-test-2.webp"
  );

  const output = path.join(
    __dirname,
    "public",
    "products-trim-test",
    "product-077-5-final-test-3.webp"
  );

  const metadata = await sharp(input).metadata();

  const top = Math.round(metadata.height * 0.03);

  await sharp(input)
    .extract({
      left: 0,
      top,
      width: metadata.width,
      height: metadata.height - top
    })
    .webp({ quality: 90 })
    .toFile(output);

  console.log("تم إنشاء الاختبار:", output);
  console.log("القص الإضافي من الأعلى:", top, "px");
}

main().catch(console.error);