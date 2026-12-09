export const REGIONS = [
  {
    name: "Sumatera",
    provinsi: [
      "Aceh",
      "Sumatera Utara",
      "Sumatera Barat",
      "Riau",
      "Kepulauan Riau",
      "Jambi",
      "Sumatera Selatan",
      "Kepulauan Bangka Belitung",
      "Bengkulu",
      "Lampung",
    ],
  },
  {
    name: "Jawa",
    provinsi: [
      "DKI Jakarta",
      "Jawa Barat",
      "Jawa Tengah",
      "DI Yogyakarta",
      "Jawa Timur",
      "Banten",
    ],
  },
  {
    name: "Bali & Nusa Tenggara",
    provinsi: ["Bali", "Nusa Tenggara Barat", "Nusa Tenggara Timur"],
  },
  {
    name: "Kalimantan",
    provinsi: [
      "Kalimantan Barat",
      "Kalimantan Tengah",
      "Kalimantan Selatan",
      "Kalimantan Timur",
      "Kalimantan Utara",
    ],
  },
  {
    name: "Sulawesi",
    provinsi: [
      "Sulawesi Utara",
      "Gorontalo",
      "Sulawesi Tengah",
      "Sulawesi Barat",
      "Sulawesi Selatan",
      "Sulawesi Tenggara",
    ],
  },
  {
    name: "Maluku",
    provinsi: ["Maluku", "Maluku Utara"],
  },
  {
    name: "Papua",
    provinsi: [
      "Papua",
      "Papua Barat",
      "Papua Barat Daya",
      "Papua Tengah",
      "Papua Pegunungan",
      "Papua Selatan",
    ],
  },
] as const;

const regionLookup = new Map<string, string>();
for (const region of REGIONS) {
  for (const provinsi of region.provinsi) {
    regionLookup.set(provinsi, region.name);
  }
}

export function regionOf(provinsi: string) {
  return regionLookup.get(provinsi) ?? "Lainnya";
}
