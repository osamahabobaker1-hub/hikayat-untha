
export const metadata = {
  title: "سياسة الشحن والتوصيل | حكاية أنثى",
  description: "سياسة الشحن والتوصيل في متجر حكاية أنثى.",
};

export default function ShippingPolicyPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#fbf5f2] px-5 py-12 text-[#684e55]">
      <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
        <h1 className="mb-3 text-2xl font-bold text-[#a66f82]">
          سياسة الشحن والتوصيل
        </h1>

        <p className="mb-8 text-sm leading-8 text-[#947e83]">
          نسعد في حكاية أنثى بإيصال هداياك إليك، ونعمل على تنسيق
          تفاصيل الشحن والتوصيل بما يناسب موقعك وطلبك.
        </p>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            1. مناطق التوصيل
          </h2>
          <p className="text-sm leading-8">
            يستقبل المتجر الطلبات من المملكة العربية السعودية ودول الخليج،
            وتختلف إمكانية التوصيل وتفاصيله بحسب الدولة والمدينة وموقع
            العميل.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            2. رسوم الشحن
          </h2>
          <p className="text-sm leading-8">
            تبلغ رسوم الشحن داخل المملكة العربية السعودية 30 ريالًا سعوديًا.
            أما الطلبات من بقية دول الخليج، فيتم تحديد رسوم الشحن بعد
            التواصل مع العميل ومعرفة الدولة والمدينة.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            3. مدة التوصيل
          </h2>
          <p className="text-sm leading-8">
            تختلف مدة التوصيل بحسب المدينة والدولة وشركة الشحن وتوفر
            المنتجات. يتم توضيح المدة المتوقعة للعميل عند تنسيق الطلب.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            4. تجهيز الطلب
          </h2>
          <p className="text-sm leading-8">
            نبدأ بتجهيز الطلب بعد مراجعته وتأكيد الدفع. وقد تحتاج
            المنتجات المخصصة أو التي تتطلب تجهيزًا خاصًا إلى وقت إضافي،
            وسيتم توضيح ذلك للعميل عند الحاجة.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            5. بيانات التوصيل
          </h2>
          <p className="text-sm leading-8">
            يرجى التأكد من إدخال رقم هاتف صحيح وعنوان واضح يشمل الدولة
            والمدينة والحي والعنوان التفصيلي، لتسهيل عملية التوصيل.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            6. متابعة الطلب
          </h2>
          <p className="text-sm leading-8">
            يمكن للعميل التواصل معنا للاستفسار عن حالة الطلب أو متابعة
            تفاصيل الشحن والتوصيل عبر قنوات التواصل الموضحة في أسفل الموقع.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-bold text-[#a66f82]">
            7. تأخر التوصيل
          </h2>
          <p className="text-sm leading-8">
            قد تحدث تأخيرات خارجة عن إرادتنا بسبب ظروف شركات الشحن أو
            الظروف التشغيلية. في هذه الحالة نحرص على التواصل مع العميل
            ومساعدته في متابعة طلبه.
          </p>
        </section>

        <div className="mt-10 border-t border-[#eadbdc] pt-5 text-center text-xs text-[#947e83]">
          حكاية أنثى – نسعد بثقتك بنا
        </div>
      </article>
    </main>
  );
}
