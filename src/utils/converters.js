// Unit converter definitions. Each category lists base unit + factors to base.

const U = {
  length: {
    base: 'm',
    label: 'Length',
    units: {
      nm: { name: 'Nanometer', f: 1e-9 },
      µm: { name: 'Micrometer', f: 1e-6 },
      mm: { name: 'Millimeter', f: 0.001 },
      cm: { name: 'Centimeter', f: 0.01 },
      m: { name: 'Meter', f: 1 },
      km: { name: 'Kilometer', f: 1000 },
      in: { name: 'Inch', f: 0.0254 },
      ft: { name: 'Foot', f: 0.3048 },
      yd: { name: 'Yard', f: 0.9144 },
      mi: { name: 'Mile', f: 1609.344 },
      nmi: { name: 'Nautical Mile', f: 1852 },
    },
  },
  weight: {
    base: 'kg',
    label: 'Weight',
    units: {
      mg: { name: 'Milligram', f: 1e-6 },
      g: { name: 'Gram', f: 0.001 },
      kg: { name: 'Kilogram', f: 1 },
      t: { name: 'Tonne', f: 1000 },
      oz: { name: 'Ounce', f: 0.0283495 },
      lb: { name: 'Pound', f: 0.453592 },
      st: { name: 'Stone', f: 6.35029 },
      ton_us: { name: 'US Ton', f: 907.185 },
    },
  },
  temperature: {
    base: 'c',
    label: 'Temperature',
    units: {
      c: { name: 'Celsius' },
      f: { name: 'Fahrenheit' },
      k: { name: 'Kelvin' },
    },
  },
  area: {
    base: 'm2',
    label: 'Area',
    units: {
      mm2: { name: 'Square Millimeter', f: 1e-6 },
      cm2: { name: 'Square Centimeter', f: 1e-4 },
      m2: { name: 'Square Meter', f: 1 },
      ha: { name: 'Hectare', f: 10000 },
      km2: { name: 'Square Kilometer', f: 1e6 },
      in2: { name: 'Square Inch', f: 0.00064516 },
      ft2: { name: 'Square Foot', f: 0.092903 },
      ac: { name: 'Acre', f: 4046.86 },
      mi2: { name: 'Square Mile', f: 2.59e6 },
    },
  },
  speed: {
    base: 'mps',
    label: 'Speed',
    units: {
      mps: { name: 'Meter / sec', f: 1 },
      kmh: { name: 'Kilometer / hr', f: 0.277778 },
      mph: { name: 'Mile / hr', f: 0.44704 },
      fps: { name: 'Foot / sec', f: 0.3048 },
      knot: { name: 'Knot', f: 0.514444 },
      mach: { name: 'Mach', f: 343 },
    },
  },
  volume: {
    base: 'l',
    label: 'Volume',
    units: {
      ml: { name: 'Milliliter', f: 0.001 },
      l: { name: 'Liter', f: 1 },
      m3: { name: 'Cubic Meter', f: 1000 },
      cm3: { name: 'Cubic Centimeter', f: 0.001 },
      in3: { name: 'Cubic Inch', f: 0.0163871 },
      ft3: { name: 'Cubic Foot', f: 28.3168 },
      gal_us: { name: 'Gallon (US)', f: 3.78541 },
      gal_uk: { name: 'Gallon (UK)', f: 4.54609 },
      cup: { name: 'Cup', f: 0.236588 },
      tbsp: { name: 'Tablespoon', f: 0.0147868 },
    },
  },
  time: {
    base: 's',
    label: 'Time',
    units: {
      ms: { name: 'Millisecond', f: 0.001 },
      s: { name: 'Second', f: 1 },
      min: { name: 'Minute', f: 60 },
      h: { name: 'Hour', f: 3600 },
      d: { name: 'Day', f: 86400 },
      wk: { name: 'Week', f: 604800 },
      mo: { name: 'Month (30d)', f: 2592000 },
      yr: { name: 'Year', f: 31557600 },
      dec: { name: 'Decade', f: 315576000 },
    },
  },
}

export const CATEGORIES = Object.fromEntries(
  Object.entries(U).map(([k, v]) => [k, { label: v.label, units: v.units }]),
)

function convertTemperature(value, from, to) {
  let c
  if (from === 'c') c = value
  else if (from === 'f') c = (value - 32) * (5 / 9)
  else if (from === 'k') c = value - 273.15
  if (to === 'c') return c
  if (to === 'f') return c * (9 / 5) + 32
  if (to === 'k') return c + 273.15
  return c
}

export function convert(category, value, from, to) {
  if (category === 'temperature') return convertTemperature(value, from, to)
  const cat = U[category]
  if (!cat?.units[from] || !cat?.units[to]) return NaN
  return (value * cat.units[from].f) / cat.units[to].f
}
