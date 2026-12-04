
import { createHash, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { products } from "@/data/products";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const WHATSAPP_NUMBER = "966536643637";

const COUNTRIES = [
  "السعودية",
  "الإمارات",
  "الكويت",
  "قطر",
  "البحرين",
  "عُمان",
];

const DELIVERY_SLOTS = ["صباحاً", "عصراً", "مساءً"];
const MAX_QUANTITY = 99;

const COFFEE_BOX_ID = 1003;
const PRAYER_RUG_ID = 1004;
const MIRROR_STAND_ID = 1005;
const COASTER_ID = 1006;

const COFFEE_COLORS = ["وردي", "موفي", "عودي", "أخضر", "أزرق"];
const COFFEE_CONTAINERS = ["علبة زجاجية", "ظرف أبيض"];

function text(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .slice(0, maxLength);
}

function phoneIsValid(value: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(value);
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function errorResponse(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  try {
    const idempotencyKey = request.headers.get("Idempotency-Key")?.trim();

    if (
      !idempotencyKey ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        idempotencyKey
      )
    ) {
      return errorResponse("معرّف محاولة الطلب غير صحيح.");
    }

    const body: unknown = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("بيانات الطلب غير صحيحة.");
    }

    const data = body as Record<string, unknown>;

    if (
      !Array.isArray(data.items) ||
      data.items.length === 0 ||
      data.items.length > 100
    ) {
      return errorResponse("السلة فارغة أو تحتوي على بيانات غير صحيحة.");
    }

    const orderItems: Array<{
      product_id: string;
      product_name: string;
      variant: string | null;
      quantity: number;
      unit_price: number;
      line_total: number;
    }> = [];

    for (const item of data.items) {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return errorResponse("أحد المنتجات غير صحيح.");
      }

      const row = item as Record<string, unknown>;
      const productId = Number(row.productId);
      const quantity = Number(row.quantity);

      if (
        !Number.isSafeInteger(productId) ||
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_QUANTITY
      ) {
        return errorResponse("رقم المنتج أو الكمية غير صحيح.");
      }

      const product = products.find((item) => item.id === productId);

      if (!product) {
        return errorResponse("أحد المنتجات لم يعد متاحاً.");
      }

      if (!Number.isFinite(product.price) || product.price <= 0) {
        return errorResponse(
          `سعر المنتج "${product.name}" غير محدد حالياً. يرجى التواصل معنا عبر واتساب.`
        );
      }

      const rawOptions = row.options;

      if (
        rawOptions !== undefined &&
        rawOptions !== null &&
        (typeof rawOptions !== "object" || Array.isArray(rawOptions))
      ) {
        return errorResponse("خيارات أحد المنتجات غير صحيحة.");
      }

      const options =
        rawOptions && typeof rawOptions === "object"
          ? (rawOptions as Record<string, unknown>)
          : {};

      const color = text(options.color, 80);
      const coffeeContainer = text(options.coffeeContainer, 80);
      const giftBag = options.giftBag === true;
      const shape = text(options.shape, 30);
      const giftCardText = text(options.giftCardText, 150);

      const variantParts: string[] = [];

      // بوكس قهوة التراويح - 1003
      if (productId === COFFEE_BOX_ID) {
        if (!COFFEE_COLORS.includes(color)) {
          return errorResponse("يرجى اختيار لون صحيح لبوكس القهوة.");
        }

        if (!COFFEE_CONTAINERS.includes(coffeeContainer)) {
          return errorResponse("يرجى اختيار عبوة قهوة صحيحة.");
        }

        if (
          options.giftBag !== undefined &&
          typeof options.giftBag !== "boolean"
        ) {
          return errorResponse("اختيار كيس الهدية غير صحيح.");
        }

        variantParts.push(`اللون: ${color}`);
        variantParts.push(`عبوة القهوة: ${coffeeContainer}`);

        if (giftBag) {
          variantParts.push("كيس هدية: نعم");
        }
      } else {
        if (giftBag) {
          return errorResponse(
            "كيس الهدية الإضافي متاح لبوكس القهوة فقط."
          );
        }

        if (coffeeContainer) {
          return errorResponse("خيار عبوة القهوة غير متاح لهذا المنتج.");
        }
      }

      // سجادة صلاة التراويح - 1004
      if (productId === PRAYER_RUG_ID) {
        const validColors = Array.from(
          { length: 5 },
          (_, index) => `اللون ${index + 1}`
        );

        if (!validColors.includes(color)) {
          return errorResponse("يرجى اختيار لون صحيح لسجادة الصلاة.");
        }

        variantParts.push(`لون السجادة: ${color}`);
      }

      // هدية استاندات المرايا - 1005
      if (productId === MIRROR_STAND_ID) {
        if (!/^الشكل (?:[1-9]|10)$/.test(shape)) {
          return errorResponse("يرجى اختيار شكل صحيح لهدية المرايا.");
        }

        if (color) {
          return errorResponse("خيار اللون غير متاح لهدية المرايا.");
        }

        variantParts.push(`الشكل المختار: ${shape}`);

        if (giftCardText) {
          variantParts.push(`عبارة كرت الإهداء: ${giftCardText}`);
        }
      } else if (shape || giftCardText) {
        return errorResponse(
          "خيارات شكل الهدية وكرت الإهداء غير متاحة لهذا المنتج."
        );
      }

      // كوستر القهوة - 1006
      if (productId === COASTER_ID) {
        const validColors = Array.from(
          { length: 6 },
          (_, index) => `اللون ${index + 1}`
        );

        if (!validColors.includes(color)) {
          return errorResponse("يرجى اختيار لون صحيح للكوستر.");
        }

        variantParts.push(`لون الكوستر: ${color}`);
      }

      const variant =
        variantParts.length > 0 ? variantParts.join("، ") : null;

      const unitPrice = round2(
        product.price + (productId === COFFEE_BOX_ID && giftBag ? 3 : 0)
      );

      orderItems.push({
        product_id: String(product.id),
        product_name: product.name,
        variant,
        quantity,
        unit_price: unitPrice,
        line_total: round2(unitPrice * quantity),
      });
    }

    const customerName = text(data.name, 120);
    const customerPhone = text(data.phone, 20);
    const country = text(data.country, 40);
    const city = text(data.city, 100);
    const district = text(data.district, 120);
    const address = text(data.address, 500);

    if (
      !customerName ||
      !phoneIsValid(customerPhone) ||
      !COUNTRIES.includes(country) ||
      !city ||
      !district ||
      !address
    ) {
      return errorResponse("يرجى مراجعة البيانات الشخصية والعنوان.");
    }

    const isGift = data.isGift === true;
    const recipientName = text(data.recipientName, 120);
    const recipientPhone = text(data.recipientPhone, 20);
    const hideSender = data.hideSender === true;
    const giftMessage = text(data.giftMessage, 250);

    if (isGift && (!recipientName || !phoneIsValid(recipientPhone))) {
      return errorResponse("يرجى مراجعة بيانات المُهدى إليه.");
    }

    const shortAddress = text(data.shortAddress, 8).toUpperCase();
    const mapLink = text(data.mapLink, 1000);

    const deliveryMode = data.deliveryMode;
    const deliveryDate = text(data.deliveryDate, 10);
    const deliverySlot = text(data.deliverySlot, 20);

    if (deliveryMode !== "asap" && deliveryMode !== "scheduled") {
      return errorResponse("طريقة التوصيل غير صحيحة.");
    }

    if (
      deliveryMode === "scheduled" &&
      (!deliveryDate || !DELIVERY_SLOTS.includes(deliverySlot))
    ) {
      return errorResponse("يرجى مراجعة موعد التوصيل والفترة المختارة.");
    }

    const notes = text(data.notes, 1000);

    const subtotal = round2(
      orderItems.reduce((sum, item) => sum + item.line_total, 0)
    );

    const discount = 0;
    const shippingFee: number | null =
      country === "السعودية" ? 30 : null;

    const codFee = 0;
    const totalBeforeShipping = round2(subtotal - discount + codFee);

    const itemsCount = orderItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const paymentMethod = "bank_transfer";

    const requestFingerprint = {
      customerName,
      customerPhone,
      country,
      city,
      district,
      address,
      isGift,
      recipientName: isGift ? recipientName : null,
      recipientPhone: isGift ? recipientPhone : null,
      hideSender: isGift && hideSender,
      giftMessage: isGift ? giftMessage : null,
      shortAddress: shortAddress || null,
      mapLink: mapLink || null,
      deliveryMode,
      deliveryDate: deliveryMode === "scheduled" ? deliveryDate : null,
      deliverySlot: deliveryMode === "scheduled" ? deliverySlot : null,
      paymentMethod,
      notes,
      couponCode: null,
      orderItems,
      subtotal,
      discount,
      shippingFee,
      codFee,
      totalBeforeShipping,
      itemsCount,
    };

    const requestHash = createHash("sha256")
      .update(JSON.stringify(requestFingerprint))
      .digest("hex");

    const now = new Date();

    const dateStamp = [
      String(now.getFullYear()).slice(-2),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");

    const generatedOrderNumber = `HA-${dateStamp}-${randomInt(1000, 9999)}`;

    const { data: savedOrderId, error: databaseError } =
      await supabaseAdmin.rpc("create_order_with_items", {
        order_data: {
          order_number: generatedOrderNumber,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: "",
          country,
          city,
          district,
          address,
          delivery_date:
            deliveryMode === "scheduled" ? deliveryDate : null,
          payment_method: paymentMethod,
          notes,
          items_count: itemsCount,
          subtotal,
          shipping_fee: shippingFee,
          total_before_shipping: totalBeforeShipping,
          is_gift: isGift,
          recipient_name: isGift ? recipientName : null,
          recipient_phone: isGift ? recipientPhone : null,
          hide_sender: isGift && hideSender,
          gift_message: isGift ? giftMessage : null,
          short_address: shortAddress || null,
          map_link: mapLink || null,
          delivery_mode: deliveryMode,
          delivery_slot:
            deliveryMode === "scheduled" ? deliverySlot : null,
          coupon_code: null,
          discount_amount: discount,
          cod_fee: codFee,
          idempotency_key: idempotencyKey,
          request_hash: requestHash,
        },
        items_data: orderItems,
      });

    if (databaseError) {
      console.error("Order database error:", databaseError);

      if (databaseError.message?.includes("IDEMPOTENCY_KEY_CONFLICT")) {
        return errorResponse(
          "بيانات الطلب تغيرت بعد محاولة سابقة. حدّث الصفحة وابدأ محاولة جديدة.",
          409
        );
      }

      return errorResponse(
        "تعذر حفظ طلبك حالياً. يرجى المحاولة مرة أخرى.",
        500
      );
    }

    const { data: savedOrder, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("order_number")
      .eq("id", savedOrderId)
      .single();

    if (lookupError || !savedOrder?.order_number) {
      return errorResponse(
        "تم حفظ الطلب ولكن تعذر تجهيز الرقم المرجعي.",
        500
      );
    }

    const orderNumber = savedOrder.order_number;

    const orderLines = orderItems
      .map(
        (item, index) =>
          `${index + 1}- ${item.product_name}
${item.variant ? `الخيارات: ${item.variant}\n` : ""}الكمية: ${item.quantity}
سعر القطعة: ${item.unit_price} ريال
الإجمالي: ${item.line_total} ريال`
      )
      .join("\n\n");

    const giftSection = isGift
      ? `
بيانات الإهداء
الطلب هدية: نعم
المُهدى إليه: ${recipientName}
جوال المُهدى إليه: ${recipientPhone}
إخفاء اسم المُرسِلة: ${hideSender ? "نعم" : "لا"}
رسالة الإهداء: ${giftMessage || "بدون رسالة"}
`
      : "";

    const deliverySection = `
موعد التوصيل: ${
      deliveryMode === "scheduled"
        ? `${deliveryDate} - ${deliverySlot}`
        : "أقرب وقت ممكن"
    }
`;

    const orderMessage = `
طلب جديد من متجر حكاية أنثى
رقم الطلب: ${orderNumber}

------------------------
تفاصيل المنتجات
------------------------

${orderLines}

------------------------
ملخص الحساب
------------------------

عدد القطع: ${itemsCount}
قيمة المنتجات: ${subtotal} ريال
الشحن: ${
      shippingFee === null
        ? "يحدد عبر الواتساب"
        : `${shippingFee} ريال`
    }
الإجمالي قبل تأكيد الشحن: ${totalBeforeShipping} ريال
طريقة الدفع: تحويل بنكي

------------------------
بيانات العميلة
------------------------

الاسم: ${customerName}
رقم الهاتف: ${customerPhone}

${giftSection}
------------------------
بيانات التوصيل
------------------------

الدولة: ${country}
المدينة: ${city}
الحي: ${district}
العنوان بالتفصيل: ${address}
${shortAddress ? `العنوان الوطني المختصر: ${shortAddress}` : ""}
${mapLink ? `رابط الموقع: ${mapLink}` : ""}
${deliverySection}
${notes ? `ملاحظات إضافية: ${notes}` : ""}

يرجى تأكيد استلام الطلب مع إرفاق إيصال التحويل البنكي.
`.trim();

    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      orderMessage
    )}`;

    return NextResponse.json({
      success: true,
      orderNumber,
      whatsappUrl,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return errorResponse(
      "حدث خطأ غير متوقع أثناء تجهيز الطلب. يرجى المحاولة مرة أخرى.",
      500
    );
  }
}
