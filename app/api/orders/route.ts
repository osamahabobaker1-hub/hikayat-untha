
import { createHash, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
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
    // التحقق من جلسة المستخدم
    const session = await auth();
    const email = session?.user?.email?.trim().toLowerCase();

    if (!email) {
      return errorResponse("يجب تسجيل الدخول أولاً.", 401);
    }

    // مفتاح فريد لكل محاولة طلب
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

    // التحقق من المنتجات والكميات
    if (
      !Array.isArray(data.items) ||
      data.items.length === 0 ||
      data.items.length > 100
    ) {
      return errorResponse("السلة فارغة أو تحتوي على بيانات غير صحيحة.");
    }

    const quantities = new Map<number, number>();

    for (const item of data.items) {
      if (!item || typeof item !== "object") {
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

      const nextQuantity = (quantities.get(productId) ?? 0) + quantity;

      if (nextQuantity > MAX_QUANTITY) {
        return errorResponse("الكمية المطلوبة أكبر من الحد المسموح.");
      }

      quantities.set(productId, nextQuantity);
    }

    const orderItems = [];

    for (const [productId, quantity] of quantities) {
      const product = products.find((item) => item.id === productId);

      if (!product) {
        return errorResponse("أحد المنتجات لم يعد متاحاً.");
      }

      if (!Number.isFinite(product.price) || product.price <= 0) {
        return errorResponse(
          `سعر المنتج "${product.name}" غير محدد حالياً. يرجى التواصل معنا عبر واتساب.`
        );
      }

      orderItems.push({
        product_id: String(product.id),
        product_name: product.name,
        variant: null,
        quantity,
        unit_price: product.price,
        line_total: round2(product.price * quantity),
      });
    }

    // البيانات الشخصية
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

    // بيانات الإهداء
    const isGift = data.isGift === true;
    const recipientName = text(data.recipientName, 120);
    const recipientPhone = text(data.recipientPhone, 20);
    const hideSender = data.hideSender === true;
    const giftMessage = text(data.giftMessage, 250);

    if (isGift && (!recipientName || !phoneIsValid(recipientPhone))) {
      return errorResponse("يرجى مراجعة بيانات المُهدى إليه.");
    }

    // بيانات العنوان
    const shortAddress = text(data.shortAddress, 8).toUpperCase();
    const mapLink = text(data.mapLink, 1000);

    if (
      shortAddress &&
      country === "السعودية" &&
      !/^[A-Z]{4}\d{4}$/.test(shortAddress)
    ) {
      return errorResponse("العنوان الوطني المختصر غير صحيح.");
    }

    if (mapLink) {
      try {
        const parsedUrl = new URL(mapLink);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          return errorResponse("رابط الموقع غير صحيح.");
        }
      } catch {
        return errorResponse("رابط الموقع غير صحيح.");
      }
    }

    // موعد التوصيل
    const deliveryMode = data.deliveryMode;
    const deliveryDate = text(data.deliveryDate, 10);
    const deliverySlot = text(data.deliverySlot, 20);

    if (!["asap", "scheduled"].includes(String(deliveryMode))) {
      return errorResponse("طريقة تحديد موعد التوصيل غير صحيحة.");
    }

    if (deliveryMode === "scheduled") {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate) ||
        !DELIVERY_SLOTS.includes(deliverySlot)
      ) {
        return errorResponse("يرجى مراجعة موعد التوصيل.");
      }

      const [year, month, day] = deliveryDate.split("-").map(Number);
      const requestedDate = new Date(Date.UTC(year, month - 1, day));

      const isRealDate =
        requestedDate.getUTCFullYear() === year &&
        requestedDate.getUTCMonth() === month - 1 &&
        requestedDate.getUTCDate() === day;

      if (!isRealDate) {
        return errorResponse("تاريخ التوصيل غير صالح.");
      }

      const today = new Date();
      const todayAtMidnight = Date.UTC(
        today.getFullYear(),
        today.getMonth(),
        today.getDate()
      );

      if (requestedDate.getTime() <= todayAtMidnight) {
        return errorResponse("يجب اختيار تاريخ التوصيل من الغد فصاعداً.");
      }
    }

    // الدفع
    const payment = data.payment;

    if (
      payment !== "تحويل بنكي" &&
      payment !== "الدفع عند الاستلام"
    ) {
      return errorResponse("طريقة الدفع غير صحيحة.");
    }

    if (payment === "الدفع عند الاستلام" && country !== "السعودية") {
      return errorResponse("الدفع عند الاستلام متاح داخل السعودية فقط.");
    }

    // أكواد الخصم غير مفعلة حالياً
    const couponCode = text(data.couponCode, 40).toUpperCase();

    if (couponCode) {
      return errorResponse("كود الخصم غير متاح حالياً.");
    }

    const notes = text(data.notes, 1000);

    // الحسابات من أسعار المنتجات على الخادم
    const subtotal = round2(
      orderItems.reduce((sum, item) => sum + item.line_total, 0)
    );

    const discount = 0;
    const shippingFee: number | null = null;
    const codFee = 0;
    const totalBeforeShipping = round2(subtotal - discount + codFee);

    const itemsCount = orderItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );

    const paymentMethod =
      payment === "تحويل بنكي" ? "bank_transfer" : "cod";

    // بصمة بيانات الطلب: تمنع استخدام المفتاح نفسه لطلب مختلف
    const requestFingerprint = {
      email,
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

    // رقم طلب جديد؛ عند التكرار سنسترجع الرقم الأصلي من قاعدة البيانات
    const now = new Date();
    const dateStamp = [
      String(now.getFullYear()).slice(-2),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");

    const generatedOrderNumber = `HA-${dateStamp}-${randomInt(
      100000,
      1000000
    )}`;

    // حفظ الطلب والمنتجات داخل معاملة واحدة
    const { data: savedOrderId, error: databaseError } =
      await supabaseAdmin.rpc("create_order_with_items", {
        order_data: {
          order_number: generatedOrderNumber,
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: email,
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
        "تعذر حفظ طلبك حالياً. لم يتم فتح واتساب، يرجى المحاولة مرة أخرى.",
        500
      );
    }

    if (!savedOrderId) {
      return errorResponse("تعذر التأكد من حفظ الطلب.", 500);
    }

    // استرجاع رقم الطلب الفعلي، سواء كان جديداً أو محفوظاً سابقاً
    const { data: savedOrder, error: lookupError } = await supabaseAdmin
      .from("orders")
      .select("order_number")
      .eq("id", savedOrderId)
      .single();

    if (lookupError || !savedOrder?.order_number) {
      console.error("Order lookup error:", lookupError);

      return errorResponse(
        "تم حفظ الطلب، لكن تعذر تجهيز رسالة واتساب. يرجى التواصل معنا.",
        500
      );
    }

    const orderNumber = savedOrder.order_number;

    // إنشاء رسالة واتساب من البيانات المعتمدة على الخادم
    const orderLines = orderItems
      .map(
        (item, index) =>
          `${index + 1}- ${item.product_name}
الكمية: ${item.quantity}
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

    const shippingLine =
      shippingFee === null
        ? "يحدد لاحقاً حسب المدينة والدولة"
        : shippingFee === 0
          ? "مجاني"
          : `${shippingFee} ريال`;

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
الشحن: ${shippingLine}
الإجمالي قبل الشحن: ${totalBeforeShipping} ريال

------------------------
بيانات العميلة
------------------------

الاسم: ${customerName}
رقم الهاتف: ${customerPhone}
البريد الإلكتروني: ${email}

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
موعد التوصيل: ${
      deliveryMode === "scheduled"
        ? `${deliveryDate} - ${deliverySlot}`
        : "أقرب وقت ممكن"
    }

------------------------
طريقة الدفع
------------------------

${payment}

ملاحظات إضافية:
${notes || "لا توجد"}

يرجى تأكيد توفر المنتجات وتكلفة الشحن وإرسال تفاصيل إتمام الطلب.

حكاية أنثى - حكاية تهدى بحب.
`.trim();

    const whatsappUrl =
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderMessage)}`;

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
