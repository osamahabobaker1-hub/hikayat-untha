
export const metadata = {
  title: "سياسة الخصوصية | حكاية أنثى",
  description: "سياسة الخصوصية وحماية بيانات العملاء في متجر حكاية أنثى.",
};

export default function PrivacyPolicyPage() {
  return (
    <main dir="rtl" className="min-h-screen bg-[#fbf5f2] px-5 py-12 text-[#684e55]">
      <article className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-sm sm:p-10">
        <h1 className="mb-3 text-2xl font-bold text-[#a66f82]">
          سياسة الخصوصية
        </h1>

        <p className="mb-8 text-sm leading-8 text-[#947e83]">
          نحرص في متجر حكاية أنثى على احترام خصوصيتك والمحافظة على بياناتك
          الشخصية عند تصفح المتجر أو تقديم طلب شراء.
        </p>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            1. المعلومات التي نجمعها
          </h2>
          <p className="text-sm leading-8">
            عند تقديم طلب عبر المتجر، قد نطلب بعض المعلومات اللازمة لإتمام
            الطلب، ومنها:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-7">
            <li>اسم العميل.</li>
            <li>رقم الهاتف ووسيلة التواصل.</li>
            <li>الدولة والمدينة والحي والعنوان.</li>
            <li>المنتجات المطلوبة والكميات والخيارات المحددة.</li>
            <li>معلومات الدفع اللازمة لمتابعة الطلب.</li>
          </ul>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            2. كيف نستخدم معلوماتك؟
          </h2>
          <p className="text-sm leading-8">
            نستخدم المعلومات التي تقدمينها من أجل:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-2 text-sm leading-7">
            <li>استلام طلبك وتجهيزه ومتابعة حالته.</li>
            <li>التواصل معك لتأكيد الطلب أو توضيح تفاصيله.</li>
            <li>تنسيق الشحن والتوصيل.</li>
            <li>متابعة التحويل البنكي وتأكيد عملية الدفع.</li>
            <li>الرد على استفساراتك ومعالجة طلبات خدمة العملاء.</li>
          </ul>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            3. مشاركة المعلومات
          </h2>
          <p className="text-sm leading-8">
            لا نبيع بياناتك الشخصية. وقد تتم مشاركة المعلومات الضرورية فقط
            مع الجهات التي تساعدنا في تنفيذ طلبك، مثل شركات الشحن أو مزودي
            الخدمات التقنية، وذلك بالقدر اللازم لتقديم الخدمة.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            4. حماية المعلومات
          </h2>
          <p className="text-sm leading-8">
            نحرص على اتخاذ إجراءات مناسبة للمحافظة على بيانات العملاء
            والحد من الوصول غير المصرح به إليها.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            5. مدة الاحتفاظ بالبيانات
          </h2>
          <p className="text-sm leading-8">
            نحتفظ بالمعلومات للمدة اللازمة لمتابعة الطلبات وتقديم الخدمة
            والوفاء بالالتزامات النظامية، ثم نتعامل معها وفق الإجراءات
            المناسبة.
          </p>
        </section>

        <section className="mb-7">
          <h2 className="mb-3 font-bold text-[#a66f82]">
            6. حقوقك وطلباتك
          </h2>
          <p className="text-sm leading-8">
            يمكنك التواصل معنا للاستفسار عن بياناتك الشخصية أو طلب تصحيح
            المعلومات غير الدقيقة، أو تقديم أي استفسار يتعلق بخصوصيتك.
          </p>
        </section>

        <section>
          <h2 className="mb-3 font-bold text-[#a66f82]">
            7. التعديلات على السياسة
          </h2>
          <p className="text-sm leading-8">
            قد نقوم بتحديث سياسة الخصوصية عند الحاجة، وسيتم نشر النسخة
            المحدثة في هذه الصفحة.
          </p>
        </section>

        <div className="mt-10 border-t border-[#eadbdc] pt-5 text-center text-xs text-[#947e83]">
          حكاية أنثى – نسعد بثقتك بنا
        </div>
      </article>
    </main>
  );
}
