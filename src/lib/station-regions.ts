import type { Station } from "@/types/database";

export type StationRegion = "bac" | "trung" | "nam";

/** `center` và `zoom` là khung nhìn của bản đồ khi chọn miền đó. */
export const STATION_REGIONS: readonly { id: StationRegion; label: string; center: string; zoom: number }[] = [
  { id: "bac", label: "Miền Bắc", center: "21.3,105.8", zoom: 7 },
  { id: "trung", label: "Miền Trung", center: "16.2,107.5", zoom: 6 },
  { id: "nam", label: "Miền Nam", center: "10.4,106.2", zoom: 7 },
];

/** Tỉnh thành (cả tên trước và sau sáp nhập) cùng các thành phố lớn hay được nhập thay tên tỉnh. */
const PLACES: Record<StationRegion, readonly string[]> = {
  bac: [
    "Miền Bắc", "Hà Nội", "Hải Phòng", "Hải Dương", "Hưng Yên", "Thái Bình", "Hà Nam", "Nam Định", "Ninh Bình",
    "Vĩnh Phúc", "Bắc Ninh", "Bắc Giang", "Quảng Ninh", "Hạ Long", "Lạng Sơn", "Cao Bằng", "Bắc Kạn",
    "Thái Nguyên", "Tuyên Quang", "Hà Giang", "Phú Thọ", "Việt Trì", "Hòa Bình", "Sơn La", "Điện Biên",
    "Lai Châu", "Lào Cai", "Yên Bái",
  ],
  trung: [
    "Miền Trung", "Thanh Hóa", "Nghệ An", "Vinh", "Hà Tĩnh", "Quảng Bình", "Đồng Hới", "Quảng Trị",
    "Thừa Thiên Huế", "Huế", "Đà Nẵng", "Quảng Nam", "Hội An", "Quảng Ngãi", "Bình Định", "Quy Nhơn",
    "Phú Yên", "Khánh Hòa", "Nha Trang", "Ninh Thuận", "Bình Thuận", "Phan Thiết", "Kon Tum", "Gia Lai",
    "Pleiku", "Đắk Lắk", "Đắc Lắc", "Buôn Ma Thuột", "Đắk Nông", "Lâm Đồng", "Đà Lạt",
  ],
  nam: [
    "Miền Nam", "Hồ Chí Minh", "HCM", "TPHCM", "Sài Gòn", "Thủ Đức", "Bình Dương", "Đồng Nai", "Biên Hòa",
    "Bà Rịa", "Vũng Tàu", "Tây Ninh", "Bình Phước", "Long An", "Tiền Giang", "Mỹ Tho", "Bến Tre", "Trà Vinh",
    "Vĩnh Long", "Đồng Tháp", "An Giang", "Kiên Giang", "Phú Quốc", "Cần Thơ", "Hậu Giang", "Sóc Trăng",
    "Bạc Liêu", "Cà Mau",
  ],
};

/** Bỏ dấu, bỏ ký tự đặc biệt, thêm khoảng trắng hai đầu để so khớp nguyên từ. */
function normalize(text: string): string {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/đ/g, "d");
  return ` ${plain.replace(/[^a-z0-9]+/g, " ").trim()} `;
}

const PLACE_KEYS = STATION_REGIONS.flatMap(({ id }) => PLACES[id].map((name) => ({ region: id, key: normalize(name) })));

/** Lấy địa danh nằm cuối chuỗi vì tên tỉnh đứng cuối địa chỉ; trùng vị trí thì ưu tiên tên dài hơn. */
function findRegion(text: string): StationRegion | null {
  const haystack = normalize(text);
  let best: { region: StationRegion; end: number; length: number } | null = null;
  for (const { region, key } of PLACE_KEYS) {
    const start = haystack.lastIndexOf(key);
    if (start < 0) continue;
    const end = start + key.length;
    if (!best || end > best.end || (end === best.end && key.length > best.length)) best = { region, end, length: key.length };
  }
  return best?.region ?? null;
}

/** Miền suy ra từ ô Tỉnh / Thành phố trong admin; ô đó trống hoặc lạ thì dò trong địa chỉ. */
export function getStationRegion(station: Pick<Station, "province" | "address">): StationRegion | null {
  return findRegion(station.province ?? "") ?? findRegion(station.address);
}

export function getRegionLabel(region: StationRegion | null): string | null {
  return STATION_REGIONS.find((r) => r.id === region)?.label ?? null;
}
