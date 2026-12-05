
import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/supabase/admin";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

const allowedStatuses = [
  "pending_confirmation",
  "confirmed",
  "preparing",
  "shipped",
  "delivered",
  "cancelled",
];

export async function GET() {
  try {
    const authorized = await isAdmin();

    if (!authorized) {
      return NextResponse.json(
        { error: "غير مصرح لك بالوصول." },
        { status: 401 }
      );
    }

    const { data: orders, error } = await supabaseAdmin
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error("Admin orders error:", error);

      return NextResponse.json(
        { error: "تعذر جلب الطلبات." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, orders });
  } catch (error) {
    console.error("Admin API error:", error);

    return NextResponse.json(
      { error: "حدث خطأ غير متوقع." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const authorized = await isAdmin();

    if (!authorized) {
      return NextResponse.json(
        { error: "غير مصرح لك بالوصول." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderId, status } = body;

    if (
      typeof orderId !== "string" ||
      !orderId.trim() ||
      typeof status !== "string" ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "بيانات الطلب أو الحالة غير صحيحة." },
        { status: 400 }
      );
    }

    const { data: order, error } = await supabaseAdmin
      .from("orders")
      .update({ status })
      .eq("id", orderId)
      .select("id, order_number, status")
      .single();

    if (error) {
      console.error("Update order status error:", error);

      return NextResponse.json(
        { error: "تعذر تحديث حالة الطلب." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "تم تحديث حالة الطلب بنجاح.",
      order,
    });
  } catch (error) {
    console.error("Admin PATCH error:", error);

    return NextResponse.json(
      { error: "حدث خطأ غير متوقع." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const authorized = await isAdmin();

    if (!authorized) {
      return NextResponse.json(
        { error: "غير مصرح لك بالوصول." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderId } = body;

    if (typeof orderId !== "string" || !orderId.trim()) {
      return NextResponse.json(
        { error: "معرّف الطلب غير صحيح." },
        { status: 400 }
      );
    }

    const { data: deletedOrder, error } = await supabaseAdmin
      .from("orders")
      .delete()
      .eq("id", orderId)
      .select("id")
      .single();

    if (error || !deletedOrder) {
      console.error("Delete order error:", error);

      return NextResponse.json(
        { error: "تعذر حذف الطلب. ربما يكون مرتبطًا ببيانات أخرى." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "تم حذف الطلب بنجاح.",
      orderId: deletedOrder.id,
    });
  } catch (error) {
    console.error("Admin DELETE error:", error);

    return NextResponse.json(
      { error: "حدث خطأ غير متوقع." },
      { status: 500 }
    );
  }
}
