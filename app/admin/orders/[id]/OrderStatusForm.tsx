
"use client";

import { useState } from "react";

const statuses = [
  { value: "pending_confirmation", label: "بانتظار التأكيد" },
  { value: "confirmed", label: "تم التأكيد" },
  { value: "preparing", label: "قيد التجهيز" },
  { value: "shipped", label: "تم الشحن" },
  { value: "delivered", label: "تم التسليم" },
  { value: "cancelled", label: "ملغي" },
];

export default function OrderStatusForm({
  orderId,
  initialStatus,
}: {
  orderId: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [savedStatus, setSavedStatus] = useState(initialStatus);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSave() {
    if (status === savedStatus) {
      setMessage("لم يتم تغيير الحالة.");
      setSuccess(false);
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          orderId,
          status,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "تعذر تحديث الحالة.");
      }

      setSavedStatus(status);
      setMessage("تم تحديث حالة الطلب بنجاح.");
      setSuccess(true);
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "حدث خطأ أثناء تحديث الحالة."
      );
      setSuccess(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-6 border-t border-[#eee5df] pt-5">
      <label
        htmlFor="order-status"
        className="mb-2 block text-sm font-semibold text-[#6b4c45]"
      >
        تغيير حالة الطلب
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <select
          id="order-status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setMessage("");
          }}
          disabled={loading}
          className="w-full rounded-xl border border-[#e8dcd5] bg-white p-3 text-sm outline-none focus:border-[#9b7168] sm:max-w-xs"
        >
          {!statuses.some((item) => item.value === status) && (
            <option value={status}>{status}</option>
          )}

          {statuses.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading || status === savedStatus}
          className="rounded-xl bg-[#9b7168] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#805a52] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? "جارٍ الحفظ..." : "حفظ الحالة"}
        </button>
      </div>

      {message && (
        <p
          role="status"
          className={`mt-3 text-sm ${
            success ? "text-green-700" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
