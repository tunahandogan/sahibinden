import { notFound } from "next/navigation";
import { getOrder } from "@/lib/sahibinden/orders";
import { SahibindenHeader } from "@/components/sahibinden/SahibindenHeader";
import { OrderDetail } from "@/components/sahibinden/OrderDetail";
import { Icon } from "@/components/sahibinden/Icon";
import { MobileOrderDetail } from "@/components/sahibinden/mobile/MobileOrderDetail";
import { enforceMaintenance } from "@/lib/admin/maintenance";

const DEFAULT_ITEM_ID = "6b3387f8886b70bfe2da3ddb";

export default async function OrderDetailPage({
  searchParams,
}: {
  searchParams: Promise<{ itemId?: string }>;
}) {
  await enforceMaintenance();
  const { itemId } = await searchParams;
  const order = await getOrder(itemId ?? DEFAULT_ITEM_ID);
  if (!order) notFound();

  return (
    <div className="min-h-screen">
      {/* Mobil görünüm */}
      <div className="min-[980px]:hidden">
        <MobileOrderDetail order={order} />
      </div>

      {/* Masaüstü görünüm */}
      <div className="hidden min-[980px]:block">
      <div className="mx-auto max-w-shell px-4 pb-16 pt-4 min-[980px]:px-0">
        <SahibindenHeader />

        <h1 className="mb-4 mt-1 text-[20px] font-bold leading-[25px] tracking-normal text-ink-80">
          Sipariş detay
        </h1>

        <OrderDetail order={order} />

        <a
          href="#"
          className="mt-6 inline-flex items-center gap-2 text-[14px] font-bold text-shb-blue"
        >
          <Icon name="arrow_left" size={14} />
          İlana geri dön
        </a>
      </div>
      </div>
    </div>
  );
}
