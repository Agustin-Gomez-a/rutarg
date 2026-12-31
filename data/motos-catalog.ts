export type MotoCatalogEntry = {
  brand: string;
  model: string;
  displacementCc: number;
  fuelTankL: number;
  consumptionKml: number;
  serviceIntervalKm: number;
};

export const MOTO_CATALOG: MotoCatalogEntry[] = [
  // KTM
  { brand: "KTM", model: "Duke 200", displacementCc: 199, fuelTankL: 13.4, consumptionKml: 34, serviceIntervalKm: 5000 },
  { brand: "KTM", model: "Duke 250", displacementCc: 249, fuelTankL: 13.4, consumptionKml: 30, serviceIntervalKm: 5000 },
  { brand: "KTM", model: "Duke 390", displacementCc: 373, fuelTankL: 15, consumptionKml: 27, serviceIntervalKm: 7500 },
  { brand: "KTM", model: "390 Adventure", displacementCc: 373, fuelTankL: 14.5, consumptionKml: 28, serviceIntervalKm: 7500 },
  { brand: "KTM", model: "890 Adventure", displacementCc: 889, fuelTankL: 20, consumptionKml: 21, serviceIntervalKm: 15000 },
  { brand: "KTM", model: "1290 Super Adventure", displacementCc: 1301, fuelTankL: 23, consumptionKml: 17, serviceIntervalKm: 15000 },
  // CFMOTO
  { brand: "CFMOTO", model: "300NK", displacementCc: 292, fuelTankL: 12.5, consumptionKml: 29, serviceIntervalKm: 5000 },
  { brand: "CFMOTO", model: "450MT", displacementCc: 449, fuelTankL: 17.5, consumptionKml: 24, serviceIntervalKm: 5000 },
  { brand: "CFMOTO", model: "450SR", displacementCc: 449, fuelTankL: 14, consumptionKml: 25, serviceIntervalKm: 5000 },
  { brand: "CFMOTO", model: "650MT", displacementCc: 649, fuelTankL: 18, consumptionKml: 21, serviceIntervalKm: 5000 },
  { brand: "CFMOTO", model: "800MT", displacementCc: 799, fuelTankL: 19, consumptionKml: 20, serviceIntervalKm: 10000 },
  // Honda
  { brand: "Honda", model: "GLH 150 Gaucha", displacementCc: 149, fuelTankL: 10.2, consumptionKml: 45, serviceIntervalKm: 3000 },
  { brand: "Honda", model: "XR 150L", displacementCc: 149, fuelTankL: 12, consumptionKml: 40, serviceIntervalKm: 3000 },
  { brand: "Honda", model: "CB 300F Twister", displacementCc: 293, fuelTankL: 14.1, consumptionKml: 32, serviceIntervalKm: 4000 },
  { brand: "Honda", model: "XR 250 Tornado", displacementCc: 249, fuelTankL: 11.5, consumptionKml: 30, serviceIntervalKm: 3000 },
  { brand: "Honda", model: "CB 500X", displacementCc: 471, fuelTankL: 17.7, consumptionKml: 27, serviceIntervalKm: 6000 },
  { brand: "Honda", model: "NC 750X", displacementCc: 745, fuelTankL: 14.1, consumptionKml: 28, serviceIntervalKm: 12000 },
  { brand: "Honda", model: "CRF 1100L Africa Twin", displacementCc: 1084, fuelTankL: 18.8, consumptionKml: 20, serviceIntervalKm: 12000 },
  // Yamaha
  { brand: "Yamaha", model: "FZ-S FI V4", displacementCc: 149, fuelTankL: 13, consumptionKml: 42, serviceIntervalKm: 3000 },
  { brand: "Yamaha", model: "XTZ 250", displacementCc: 249, fuelTankL: 11, consumptionKml: 32, serviceIntervalKm: 4000 },
  { brand: "Yamaha", model: "MT-03", displacementCc: 321, fuelTankL: 14, consumptionKml: 25, serviceIntervalKm: 5000 },
  { brand: "Yamaha", model: "MT-07", displacementCc: 689, fuelTankL: 14, consumptionKml: 23, serviceIntervalKm: 10000 },
  { brand: "Yamaha", model: "Ténéré 700", displacementCc: 689, fuelTankL: 16, consumptionKml: 23, serviceIntervalKm: 10000 },
  { brand: "Yamaha", model: "Tracer 9 GT", displacementCc: 890, fuelTankL: 19, consumptionKml: 20, serviceIntervalKm: 10000 },
  // Royal Enfield
  { brand: "Royal Enfield", model: "Hunter 350", displacementCc: 349, fuelTankL: 13, consumptionKml: 34, serviceIntervalKm: 5000 },
  { brand: "Royal Enfield", model: "Meteor 350", displacementCc: 349, fuelTankL: 15, consumptionKml: 33, serviceIntervalKm: 5000 },
  { brand: "Royal Enfield", model: "Himalayan 411", displacementCc: 411, fuelTankL: 15, consumptionKml: 28, serviceIntervalKm: 5000 },
  { brand: "Royal Enfield", model: "Himalayan 450", displacementCc: 452, fuelTankL: 17, consumptionKml: 27, serviceIntervalKm: 5000 },
  { brand: "Royal Enfield", model: "Interceptor 650", displacementCc: 648, fuelTankL: 13.7, consumptionKml: 23, serviceIntervalKm: 5000 },
  { brand: "Royal Enfield", model: "Super Meteor 650", displacementCc: 648, fuelTankL: 15.7, consumptionKml: 22, serviceIntervalKm: 5000 },
  // BMW
  { brand: "BMW", model: "G 310 GS", displacementCc: 313, fuelTankL: 11.5, consumptionKml: 29, serviceIntervalKm: 10000 },
  { brand: "BMW", model: "F 850 GS", displacementCc: 853, fuelTankL: 15, consumptionKml: 22, serviceIntervalKm: 10000 },
  { brand: "BMW", model: "R 1250 GS", displacementCc: 1254, fuelTankL: 20, consumptionKml: 19, serviceIntervalKm: 10000 },
  { brand: "BMW", model: "R 1300 GS", displacementCc: 1300, fuelTankL: 19, consumptionKml: 20, serviceIntervalKm: 10000 },
  // Ducati
  { brand: "Ducati", model: "Scrambler Icon", displacementCc: 803, fuelTankL: 13.5, consumptionKml: 19, serviceIntervalKm: 12000 },
  { brand: "Ducati", model: "Multistrada V2", displacementCc: 937, fuelTankL: 20, consumptionKml: 17, serviceIntervalKm: 15000 },
  { brand: "Ducati", model: "Multistrada V4", displacementCc: 1158, fuelTankL: 22, consumptionKml: 15, serviceIntervalKm: 15000 },
  // Kawasaki & Suzuki & Benelli & Bajaj & Voge
  { brand: "Kawasaki", model: "Versys-X 300", displacementCc: 296, fuelTankL: 17, consumptionKml: 26, serviceIntervalKm: 6000 },
  { brand: "Kawasaki", model: "Versys 650", displacementCc: 649, fuelTankL: 21, consumptionKml: 21, serviceIntervalKm: 6000 },
  { brand: "Suzuki", model: "V-Strom 250SX", displacementCc: 249, fuelTankL: 12, consumptionKml: 35, serviceIntervalKm: 4000 },
  { brand: "Suzuki", model: "V-Strom 650XT", displacementCc: 645, fuelTankL: 20, consumptionKml: 22, serviceIntervalKm: 6000 },
  { brand: "Benelli", model: "TRK 251", displacementCc: 249, fuelTankL: 18, consumptionKml: 28, serviceIntervalKm: 4000 },
  { brand: "Benelli", model: "TRK 502X", displacementCc: 500, fuelTankL: 20, consumptionKml: 22, serviceIntervalKm: 4000 },
  { brand: "Bajaj", model: "Rouser NS 200", displacementCc: 199, fuelTankL: 12, consumptionKml: 36, serviceIntervalKm: 4000 },
  { brand: "Bajaj", model: "Dominar 400", displacementCc: 373, fuelTankL: 13, consumptionKml: 27, serviceIntervalKm: 5000 },
  { brand: "Voge", model: "300 Rally", displacementCc: 292, fuelTankL: 11, consumptionKml: 30, serviceIntervalKm: 4000 },
  { brand: "Voge", model: "DS525X", displacementCc: 494, fuelTankL: 16.5, consumptionKml: 24, serviceIntervalKm: 5000 },
  { brand: "Voge", model: "DS900X", displacementCc: 895, fuelTankL: 17, consumptionKml: 20, serviceIntervalKm: 10000 },
  { brand: "Corven", model: "Triax 250 Touring", displacementCc: 249, fuelTankL: 14, consumptionKml: 28, serviceIntervalKm: 3000 },
  { brand: "Hero", model: "XPulse 200 4V", displacementCc: 199, fuelTankL: 13, consumptionKml: 36, serviceIntervalKm: 3000 },
];

export const MOTO_BRANDS = Array.from(new Set(MOTO_CATALOG.map((m) => m.brand))).sort();

export const MOTO_YEARS = Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i);

export function getModelsByBrand(brand: string): MotoCatalogEntry[] {
  return MOTO_CATALOG.filter((m) => m.brand === brand);
}
