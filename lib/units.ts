const r1 = (n: number) => Math.round(n * 10) / 10;
export const kmhToMph = (kmh: number) => r1(kmh / 1.609344);
export const kgToLbs = (kg: number) => r1(kg * 2.20462);
