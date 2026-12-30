import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getOrder } from "@/lib/sahibinden/orders";
import { MobileAddress } from "@/components/sahibinden/mobile/MobileAddress";
import { SahibindenHeader } from "@/components/sahibinden/SahibindenHeader";
import { AddressForm } from "@/components/sahibinden/AddressForm";
import { AddressSummaryCard } from "@/components/sahibinden/AddressSummaryCard";
import { Card, CardTitle, CardDivider } from "@/components/sahibinden/Card";
import { Icon } from "@/components/sahibinden/Icon";
import { BackLink } from "@/components/sahibinden/BackLink";
import { enforceMaintenance } from "@/lib/admin/maintenance";

const DEFAULT_ITEM_ID = "6b3387f8886b70bfe2da3ddb";

export default async function AddressPage({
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
        <Suspense fallback={null}>
          <MobileAddress />
        </Suspense>
      </div>

      {/* Masaüstü görünüm */}
      <div className="hidden min-[980px]:block">
      <div className="mx-auto max-w-shell px-4 pb-16 pt-4 min-[980px]:px-0">
        <SahibindenHeader />

        <div className="mt-1 flex flex-col items-start gap-4 min-[980px]:flex-row">
          {/* Left: address form */}
          <div className="w-full min-w-0 flex-1">
            <Card>
              <CardTitle className="mb-2">Adres bilgileri</CardTitle>
              <CardDivider />
              <div className="mt-4">
                <AddressForm />
              </div>
            </Card>
          </div>

          {/* Right: order summary */}
          <div className="w-full min-[980px]:w-[304px]">
            <AddressSummaryCard order={order} />
          </div>
        </div>

        <BackLink className="mt-6 inline-flex items-center gap-2 text-[14px] font-bold text-shb-blue">
          <Icon name="arrow_left" size={14} />
          Geri dön
        </BackLink>
      </div>
      </div>
    </div>
  );
}
