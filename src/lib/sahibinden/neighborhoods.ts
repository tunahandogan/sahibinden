// Mahalle verisi artık projeye gömülü (il/ilçe gibi). Dış API'ye gidilmez.
// districtId -> Türkçe sıralı mahalle adları. İleride DB'ye bağlanacak seam burası.
import data from "./neighborhoods-data.json";

const MAP = data as Record<string, string[]>;

export async function getNeighborhoods(districtId: number): Promise<string[]> {
  return MAP[String(districtId)] ?? [];
}
