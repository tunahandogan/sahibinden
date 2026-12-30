import { notFound } from "next/navigation";
import { getOrder } from "@/lib/sahibinden/orders";
import { getPaymentSettings } from "@/lib/db/paymentSettings";
import { SahibindenHeader } from "@/components/sahibinden/SahibindenHeader";
import { DeliveryInfoCard } from "@/components/sahibinden/DeliveryInfoCard";
import { PaymentMethods } from "@/components/sahibinden/PaymentMethods";
import { AgreementsSection } from "@/components/sahibinden/AgreementsSection";
import { PaymentSummaryCard } from "@/components/sahibinden/PaymentSummaryCard";
import { PhoneModal } from "@/components/sahibinden/PhoneModal";
import { BackLink } from "@/components/sahibinden/BackLink";
import { Icon } from "@/components/sahibinden/Icon";
import { MobilePayment } from "@/components/sahibinden/mobile/MobilePayment";
import { enforceMaintenance } from "@/lib/admin/maintenance";

const DEFAULT_ITEM_ID = "6b3387f8886b70bfe2da3ddb";

export default async function PaymentPage({
  searchParams,
}: {
  searchParams: Promise<{ itemId?: string }>;
}) {
  await enforceMaintenance();
  const { itemId } = await searchParams;
  const order = await getOrder(itemId ?? DEFAULT_ITEM_ID);
  if (!order) notFound();
  const iban = await getPaymentSettings();

  return (
    <div className="min-h-screen">
      {/* Mobil görünüm */}
      <div className="min-[980px]:hidden">
        <MobilePayment order={order} iban={iban} />
      </div>

      {/* Masaüstü görünüm */}
      <div className="hidden min-[980px]:block">
      <div className="mx-auto max-w-shell px-4 pb-16 pt-4 min-[980px]:px-0">
        <SahibindenHeader />

        <h1 className="mb-4 mt-1 text-[20px] font-bold leading-[25px] tracking-normal text-ink-80">
          Teslimat ve ödeme
        </h1>

        <div className="flex flex-col items-start gap-4 min-[980px]:flex-row">
          {/* Left column */}
          <div className="w-full min-w-0 flex-1 space-y-4">
            <DeliveryInfoCard />
            <PaymentMethods
              iban={iban}
              plans={order.installmentPlans}
              total={order.summary.grandTotal}
            />
            <AgreementsSection />
          </div>

          {/* Right column (sticky on desktop) */}
          <div className="w-full min-[980px]:sticky min-[980px]:top-4 min-[980px]:w-[304px] min-[980px]:self-start">
            <PaymentSummaryCard order={order} />
          </div>
        </div>

        <BackLink className="mt-6 inline-flex items-center gap-2 text-[14px] font-bold text-shb-blue">
          <Icon name="arrow_left" size={14} />
          Geri dön
        </BackLink>
      </div>

        <PhoneModal />
      </div>
    </div>
  );
}
