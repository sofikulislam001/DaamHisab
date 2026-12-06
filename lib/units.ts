// প্রতিটি ইউনিটের factor = ১ ইউনিট কত "বেস ইউনিট" এর সমান
export type UnitDef = { [name: string]: number };
export type UnitSet = { base: string; units: UnitDef } | { special: "temperature" | "pace" };

export const unitSets: Record<string, UnitSet> = {
  "length-converter": { base: "Meter", units: {
    Millimeter: 0.001, Centimeter: 0.01, Meter: 1, Kilometer: 1000,
    Inch: 0.0254, Foot: 0.3048, Yard: 0.9144, Mile: 1609.344, "Nautical Mile": 1852 } },
  "weight-converter": { base: "Kilogram", units: {
    Milligram: 1e-6, Gram: 0.001, Kilogram: 1, "Metric Ton": 1000,
    Ounce: 0.028349523125, Pound: 0.45359237, Stone: 6.35029318, Seer: 0.9331 } },
  "area-converter": { base: "Square Meter", units: {
    "Square Millimeter": 1e-6, "Square Centimeter": 1e-4, "Square Meter": 1, "Square Kilometer": 1e6,
    "Square Inch": 0.00064516, "Square Foot": 0.09290304, "Square Yard": 0.83612736,
    Acre: 4046.8564224, Hectare: 10000, Decimal: 40.4685642, Katha: 66.8903 } },
  "volume-converter": { base: "Liter", units: {
    Milliliter: 0.001, Liter: 1, "Cubic Meter": 1000, "Cubic Centimeter": 0.001,
    "Gallon (US)": 3.785411784, Quart: 0.946352946, Pint: 0.473176473, Cup: 0.2365882365,
    "Fluid Ounce": 0.0295735296, Tablespoon: 0.01478676478, Teaspoon: 0.00492892159 } },
  "speed-converter": { base: "m/s", units: {
    "m/s": 1, "km/h": 1 / 3.6, mph: 0.44704, Knot: 0.514444, "ft/s": 0.3048, Mach: 340.29 } },
  "time-converter": { base: "Second", units: {
    Millisecond: 0.001, Second: 1, Minute: 60, Hour: 3600, Day: 86400,
    Week: 604800, Month: 2629800, Year: 31557600 } },
  "energy-converter": { base: "Joule", units: {
    Joule: 1, Kilojoule: 1000, Calorie: 4.184, Kilocalorie: 4184,
    "Watt-hour": 3600, "Kilowatt-hour": 3.6e6, BTU: 1055.05585, "Electronvolt": 1.602176634e-19 } },
  "power-converter": { base: "Watt", units: {
    Milliwatt: 0.001, Watt: 1, Kilowatt: 1000, Megawatt: 1e6, "Horsepower": 745.699872, "BTU/hour": 0.29307107 } },
  "frequency-converter": { base: "Hertz", units: {
    Hertz: 1, Kilohertz: 1e3, Megahertz: 1e6, Gigahertz: 1e9, RPM: 1 / 60 } },
  "angle-converter": { base: "Degree", units: {
    Degree: 1, Radian: 180 / Math.PI, Gradian: 0.9, Arcminute: 1 / 60, Arcsecond: 1 / 3600, Turn: 360 } },
  "data-storage-converter": { base: "Byte", units: {
    Bit: 0.125, Byte: 1, Kilobyte: 1024, Megabyte: 1024 ** 2, Gigabyte: 1024 ** 3,
    Terabyte: 1024 ** 4, Petabyte: 1024 ** 5 } },
  "charge-converter": { base: "Coulomb", units: {
    Coulomb: 1, Millicoulomb: 1e-3, Microcoulomb: 1e-6, "Ampere-hour": 3600, "Milliampere-hour": 3.6, Faraday: 96485.33212 } },
  "current-converter": { base: "Ampere", units: {
    Microampere: 1e-6, Milliampere: 1e-3, Ampere: 1, Kiloampere: 1e3 } },
  "voltage-converter": { base: "Volt", units: {
    Microvolt: 1e-6, Millivolt: 1e-3, Volt: 1, Kilovolt: 1e3, Megavolt: 1e6 } },
  "temperature-converter": { special: "temperature" },
  "pace-converter": { special: "pace" }
};

export function convertTemp(v: number, from: string, to: string) {
  let c = from === "Celsius" ? v : from === "Fahrenheit" ? (v - 32) * 5 / 9 : v - 273.15;
  return to === "Celsius" ? c : to === "Fahrenheit" ? c * 9 / 5 + 32 : c + 273.15;
}

// Pace: সবকিছু "মিনিট প্রতি কিমি" এ নিয়ে হিসাব
export const paceUnits = ["min/km", "min/mile", "km/h", "mph"];
export function convertPace(v: number, from: string, to: string) {
  if (v <= 0) return NaN;
  const minPerKm =
    from === "min/km" ? v : from === "min/mile" ? v / 1.609344 : from === "km/h" ? 60 / v : 60 / (v * 1.609344);
  return to === "min/km" ? minPerKm : to === "min/mile" ? minPerKm * 1.609344 : to === "km/h" ? 60 / minPerKm : 60 / (minPerKm * 1.609344);
}
