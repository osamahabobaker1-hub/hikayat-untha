
import { NextResponse } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const orderNumber = searchParams.get("orderNumber")?.trim() ?? "";
    const phone = searchParams.get("phone")?.trim() ?? "";

    if (
      !/^HA-\d{6}-\d{4}$/.test(orderNumber) ||
      !/^\+[1-9]\d{7,14}$/.test(phone)
    ) {
      return NextResponse.json(
        { error: "يرجى التأكد من رقم الطلب ورقم الجوال." },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .select("order_number, status, created_at")
      .eq("order_number", orderNumber)
      .eq("customer_phone", phone)
      .maybeSingle();

    if (error) {
      console.error("Order tracking error:", error);

      return NextResponse.json(
        { error: "تعذر التحقق من الطلب حاليًا. حاولي مرة أخرى." },
        { status: 500 }
      );
    }

    if (!order) {
      return NextResponse.json(
        { error: "لم نعثر على طلب بهذه البيانات. تحققي من الرقم والجوال." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.order_number,
        status: order.status,
        createdAt: order.created_at,
      },
    });
  } catch (error) {
    unstable_rethrow(error);

    console.error("Order tracking API error:", error);

    return NextResponse.json(
      { error: "حدث خطأ غير متوقع. حاولي مرة أخرى." },
      { status: 500 }
    );
  }
}
