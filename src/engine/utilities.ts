import type { AngleUnit } from '../types/calculator';
import { evaluateNumeric, DEFAULT_VARIABLES, type VariableScope } from './evaluator';
import { formatNumber, toExactLatex } from './formatting';

export function solveRatio(
  unknownPosition: 'C' | 'X',
  a: number,
  b: number,
  cOrD: number
): { value: number; exactLatex: string; decimal: string } {
  // If unknownPosition === 'C': A:B = X:D  => X = (A * D) / B
  // If unknownPosition === 'X': A:B = C:X  => X = (B * C) / A
  let value: number;
  if (unknownPosition === 'C') {
    if (b === 0) throw new Error('Math ERROR');
    value = (a * cOrD) / b;
  } else {
    if (a === 0) throw new Error('Math ERROR');
    value = (b * cOrD) / a;
  }
  return {
    value,
    exactLatex: toExactLatex(value) ?? formatNumber(value),
    decimal: formatNumber(value),
  };
}

export function evaluateVerify(
  leftExpr: string,
  operator: '=' | '!=' | '>' | '<' | '>=' | '<=',
  rightExpr: string,
  variables: VariableScope = DEFAULT_VARIABLES,
  angleUnit: AngleUnit = 'RAD',
  secondOp?: '=' | '!=' | '>' | '<' | '>=' | '<=',
  thirdExpr?: string
): { verdict: boolean; leftVal: string; rightVal: string } {
  const comparePair = (
    a: number,
    op: '=' | '!=' | '>' | '<' | '>=' | '<=',
    b: number
  ): boolean => {
    const eps = 1e-10;
    switch (op) {
      case '=':
        return Math.abs(a - b) <= eps;
      case '!=':
        return Math.abs(a - b) > eps;
      case '>':
        return a > b + eps;
      case '<':
        return a < b - eps;
      case '>=':
        return a >= b - eps;
      case '<=':
        return a <= b + eps;
    }
  };

  const l = evaluateNumeric(leftExpr, variables, angleUnit);
  const r = evaluateNumeric(rightExpr, variables, angleUnit);
  let verdict = comparePair(l, operator, r);

  if (secondOp && thirdExpr && thirdExpr.trim()) {
    const t = evaluateNumeric(thirdExpr, variables, angleUnit);
    verdict = verdict && comparePair(r, secondOp, t);
    return {
      verdict,
      leftVal: `${formatNumber(l)} ${operator} ${formatNumber(r)}`,
      rightVal: formatNumber(t),
    };
  }

  return {
    verdict,
    leftVal: formatNumber(l),
    rightVal: formatNumber(r),
  };
}

export interface ScientificConstant {
  code: string;
  symbol: string;
  nameVi: string;
  nameEn: string;
  value: number;
  unit: string;
  category: 'universal' | 'electromagnetic' | 'atomic' | 'physicochemical';
}

// 47 Standard CODATA Scientific Constants
export const SCIENTIFIC_CONSTANTS: ScientificConstant[] = [
  { code: 'c0', symbol: 'c₀', nameVi: 'Tốc độ ánh sáng chân không', nameEn: 'Speed of light in vacuum', value: 299792458, unit: 'm/s', category: 'universal' },
  { code: 'h', symbol: 'h', nameVi: 'Hằng số Planck', nameEn: 'Planck constant', value: 6.62607015e-34, unit: 'J·s', category: 'universal' },
  { code: 'hbar', symbol: 'ħ', nameVi: 'Hằng số Planck rút gọn', nameEn: 'Reduced Planck constant', value: 1.054571817e-34, unit: 'J·s', category: 'universal' },
  { code: 'G', symbol: 'G', nameVi: 'Hằng số hấp dẫn', nameEn: 'Newtonian constant of gravitation', value: 6.67430e-11, unit: 'm³/(kg·s²)', category: 'universal' },
  { code: 'g', symbol: 'g', nameVi: 'Gia tốc trọng trường chuẩn', nameEn: 'Standard gravity', value: 9.80665, unit: 'm/s²', category: 'universal' },
  { code: 'mu0', symbol: 'μ₀', nameVi: 'Độ từ thẩm chân không', nameEn: 'Vacuum magnetic permeability', value: 1.25663706212e-6, unit: 'N/A²', category: 'electromagnetic' },
  { code: 'eps0', symbol: 'ε₀', nameVi: 'Hằng số điện môi chân không', nameEn: 'Vacuum electric permittivity', value: 8.8541878128e-12, unit: 'F/m', category: 'electromagnetic' },
  { code: 'Z0', symbol: 'Z₀', nameVi: 'Trở kháng chân không', nameEn: 'Characteristic impedance of vacuum', value: 376.730313668, unit: 'Ω', category: 'electromagnetic' },
  { code: 'e_chg', symbol: 'e', nameVi: 'Điện tích nguyên tố', nameEn: 'Elementary charge', value: 1.602176634e-19, unit: 'C', category: 'electromagnetic' },
  { code: 'Phi0', symbol: 'Φ₀', nameVi: 'Lượng tử từ thông', nameEn: 'Magnetic flux quantum', value: 2.067833848e-15, unit: 'Wb', category: 'electromagnetic' },
  { code: 'G0', symbol: 'G₀', nameVi: 'Lượng tử độ dẫn', nameEn: 'Conductance quantum', value: 7.748091729e-5, unit: 'S', category: 'electromagnetic' },
  { code: 'KJ', symbol: 'K_J', nameVi: 'Hằng số Josephson', nameEn: 'Josephson constant', value: 4.835978484e14, unit: 'Hz/V', category: 'electromagnetic' },
  { code: 'RK', symbol: 'R_K', nameVi: 'Hằng số von Klitzing', nameEn: 'von Klitzing constant', value: 25812.80745, unit: 'Ω', category: 'electromagnetic' },
  { code: 'muB', symbol: 'μ_B', nameVi: 'Magneton Bohr', nameEn: 'Bohr magneton', value: 9.2740100783e-24, unit: 'J/T', category: 'electromagnetic' },
  { code: 'muN', symbol: 'μ_N', nameVi: 'Magneton hạt nhân', nameEn: 'Nuclear magneton', value: 5.0507837461e-27, unit: 'J/T', category: 'electromagnetic' },
  { code: 'mp', symbol: 'm_p', nameVi: 'Khối lượng proton', nameEn: 'Proton mass', value: 1.67262192369e-27, unit: 'kg', category: 'atomic' },
  { code: 'mn', symbol: 'm_n', nameVi: 'Khối lượng neutron', nameEn: 'Neutron mass', value: 1.67492749804e-27, unit: 'kg', category: 'atomic' },
  { code: 'me', symbol: 'm_e', nameVi: 'Khối lượng electron', nameEn: 'Electron mass', value: 9.1093837015e-31, unit: 'kg', category: 'atomic' },
  { code: 'mmu', symbol: 'm_μ', nameVi: 'Khối lượng muon', nameEn: 'Muon mass', value: 1.883531627e-28, unit: 'kg', category: 'atomic' },
  { code: 'a0', symbol: 'a₀', nameVi: 'Bán kính Bohr', nameEn: 'Bohr radius', value: 5.29177210903e-11, unit: 'm', category: 'atomic' },
  { code: 'alpha', symbol: 'α', nameVi: 'Hằng số cấu trúc tinh tế', nameEn: 'Fine-structure constant', value: 7.2973525693e-3, unit: '1', category: 'atomic' },
  { code: 're', symbol: 'r_e', nameVi: 'Bán kính electron cổ điển', nameEn: 'Classical electron radius', value: 2.8179403262e-15, unit: 'm', category: 'atomic' },
  { code: 'lamC', symbol: 'λ_C', nameVi: 'Bước sóng Compton', nameEn: 'Compton wavelength', value: 2.42631023867e-12, unit: 'm', category: 'atomic' },
  { code: 'gammap', symbol: 'γ_p', nameVi: 'Tỷ số từ hồi chuyển proton', nameEn: 'Proton gyromagnetic ratio', value: 2.6752218744e8, unit: '1/(s·T)', category: 'atomic' },
  { code: 'lamCp', symbol: 'λ_Cp', nameVi: 'Bước sóng Compton proton', nameEn: 'Proton Compton wavelength', value: 1.32140985539e-15, unit: 'm', category: 'atomic' },
  { code: 'lamCn', symbol: 'λ_Cn', nameVi: 'Bước sóng Compton neutron', nameEn: 'Neutron Compton wavelength', value: 1.31959090581e-15, unit: 'm', category: 'atomic' },
  { code: 'Rinf', symbol: 'R_∞', nameVi: 'Hằng số Rydberg', nameEn: 'Rydberg constant', value: 10973731.568160, unit: '1/m', category: 'atomic' },
  { code: 'u', symbol: 'u', nameVi: 'Đơn vị khối lượng nguyên tử', nameEn: 'Atomic mass constant', value: 1.66053906660e-27, unit: 'kg', category: 'atomic' },
  { code: 'mup', symbol: 'μ_p', nameVi: 'Mô-men từ proton', nameEn: 'Proton magnetic moment', value: 1.41060679736e-26, unit: 'J/T', category: 'atomic' },
  { code: 'mue', symbol: 'μ_e', nameVi: 'Mô-men từ electron', nameEn: 'Electron magnetic moment', value: -9.2847647043e-24, unit: 'J/T', category: 'atomic' },
  { code: 'mun', symbol: 'μ_n', nameVi: 'Mô-men từ neutron', nameEn: 'Neutron magnetic moment', value: -9.6623651e-27, unit: 'J/T', category: 'atomic' },
  { code: 'mumu', symbol: 'μ_μ', nameVi: 'Mô-men từ muon', nameEn: 'Muon magnetic moment', value: -4.49044830e-26, unit: 'J/T', category: 'atomic' },
  { code: 'F', symbol: 'F', nameVi: 'Hằng số Faraday', nameEn: 'Faraday constant', value: 96485.33212, unit: 'C/mol', category: 'physicochemical' },
  { code: 'NA', symbol: 'N_A', nameVi: 'Hằng số Avogadro', nameEn: 'Avogadro constant', value: 6.02214076e23, unit: '1/mol', category: 'physicochemical' },
  { code: 'kB', symbol: 'k_B', nameVi: 'Hằng số Boltzmann', nameEn: 'Boltzmann constant', value: 1.380649e-23, unit: 'J/K', category: 'physicochemical' },
  { code: 'Vm', symbol: 'V_m', nameVi: 'Thể tích mol khí lý tưởng (STP)', nameEn: 'Molar volume of ideal gas', value: 0.02271095464, unit: 'm³/mol', category: 'physicochemical' },
  { code: 'R', symbol: 'R', nameVi: 'Hằng số khí lý tưởng', nameEn: 'Molar gas constant', value: 8.314462618, unit: 'J/(mol·K)', category: 'physicochemical' },
  { code: 'c1', symbol: 'c₁', nameVi: 'Hằng số bức xạ thứ nhất', nameEn: 'First radiation constant', value: 3.741771852e-16, unit: 'W·m²', category: 'physicochemical' },
  { code: 'c2', symbol: 'c₂', nameVi: 'Hằng số bức xạ thứ hai', nameEn: 'Second radiation constant', value: 1.438776877e-2, unit: 'm·K', category: 'physicochemical' },
  { code: 'sigma', symbol: 'σ', nameVi: 'Hằng số Stefan-Boltzmann', nameEn: 'Stefan-Boltzmann constant', value: 5.670374419e-8, unit: 'W/(m²·K⁴)', category: 'physicochemical' },
  { code: 'atm', symbol: 'atm', nameVi: 'Áp suất khí quyển chuẩn', nameEn: 'Standard atmosphere', value: 101325, unit: 'Pa', category: 'physicochemical' },
  { code: 'Rk_e', symbol: 'k_e', nameVi: 'Hằng số Coulomb', nameEn: 'Coulomb constant', value: 8.9875517923e9, unit: 'N·m²/C²', category: 'electromagnetic' },
  { code: 'Eh', symbol: 'E_h', nameVi: 'Năng lượng Hartree', nameEn: 'Hartree energy', value: 4.3597447222071e-18, unit: 'J', category: 'atomic' },
  { code: 'bWien', symbol: 'b', nameVi: 'Hằng số dịch chuyển Wien', nameEn: 'Wien displacement constant', value: 2.897771955e-3, unit: 'm·K', category: 'physicochemical' },
  { code: 't0', symbol: 'T₀', nameVi: 'Độ không tuyệt đối (0°C)', nameEn: 'Ice point in Kelvin', value: 273.15, unit: 'K', category: 'physicochemical' },
  { code: 'eV', symbol: 'eV', nameVi: 'Electron-volt sang Joule', nameEn: 'Electron volt in Joules', value: 1.602176634e-19, unit: 'J', category: 'atomic' },
  { code: 'MeV', symbol: 'u·c²', nameVi: 'Năng lượng 1u (MeV)', nameEn: 'Atomic mass energy (MeV)', value: 931.49410242, unit: 'MeV', category: 'atomic' },
];

export interface UnitConversion {
  id: string;
  label: string;
  category: string;
  convert: (v: number) => number;
}

// 40 Standard Scientific Unit Conversions
export const UNIT_CONVERSIONS: UnitConversion[] = [
  { id: 'in_cm', label: 'in → cm', category: 'Length', convert: (v) => v * 2.54 },
  { id: 'cm_in', label: 'cm → in', category: 'Length', convert: (v) => v / 2.54 },
  { id: 'ft_m', label: 'ft → m', category: 'Length', convert: (v) => v * 0.3048 },
  { id: 'm_ft', label: 'm → ft', category: 'Length', convert: (v) => v / 0.3048 },
  { id: 'yd_m', label: 'yd → m', category: 'Length', convert: (v) => v * 0.9144 },
  { id: 'm_yd', label: 'm → yd', category: 'Length', convert: (v) => v / 0.9144 },
  { id: 'mile_km', label: 'mile → km', category: 'Length', convert: (v) => v * 1.609344 },
  { id: 'km_mile', label: 'km → mile', category: 'Length', convert: (v) => v / 1.609344 },
  { id: 'nmile_m', label: 'n mile → m', category: 'Length', convert: (v) => v * 1852 },
  { id: 'm_nmile', label: 'm → n mile', category: 'Length', convert: (v) => v / 1852 },
  { id: 'acre_m2', label: 'acre → m²', category: 'Area', convert: (v) => v * 4046.8564224 },
  { id: 'm2_acre', label: 'm² → acre', category: 'Area', convert: (v) => v / 4046.8564224 },
  { id: 'galUS_L', label: 'gal(US) → L', category: 'Volume', convert: (v) => v * 3.785411784 },
  { id: 'L_galUS', label: 'L → gal(US)', category: 'Volume', convert: (v) => v / 3.785411784 },
  { id: 'galUK_L', label: 'gal(UK) → L', category: 'Volume', convert: (v) => v * 4.54609 },
  { id: 'L_galUK', label: 'L → gal(UK)', category: 'Volume', convert: (v) => v / 4.54609 },
  { id: 'pc_km', label: 'pc → km', category: 'Length', convert: (v) => v * 3.085677581e13 },
  { id: 'km_pc', label: 'km → pc', category: 'Length', convert: (v) => v / 3.085677581e13 },
  { id: 'kmh_ms', label: 'km/h → m/s', category: 'Speed', convert: (v) => v / 3.6 },
  { id: 'ms_kmh', label: 'm/s → km/h', category: 'Speed', convert: (v) => v * 3.6 },
  { id: 'oz_g', label: 'oz → g', category: 'Mass', convert: (v) => v * 28.349523125 },
  { id: 'g_oz', label: 'g → oz', category: 'Mass', convert: (v) => v / 28.349523125 },
  { id: 'lb_kg', label: 'lb → kg', category: 'Mass', convert: (v) => v * 0.45359237 },
  { id: 'kg_lb', label: 'kg → lb', category: 'Mass', convert: (v) => v / 0.45359237 },
  { id: 'atm_Pa', label: 'atm → Pa', category: 'Pressure', convert: (v) => v * 101325 },
  { id: 'Pa_atm', label: 'Pa → atm', category: 'Pressure', convert: (v) => v / 101325 },
  { id: 'mmHg_Pa', label: 'mmHg → Pa', category: 'Pressure', convert: (v) => v * 133.322387415 },
  { id: 'Pa_mmHg', label: 'Pa → mmHg', category: 'Pressure', convert: (v) => v / 133.322387415 },
  { id: 'hp_kW', label: 'hp → kW', category: 'Power', convert: (v) => v * 0.745699872 },
  { id: 'kW_hp', label: 'kW → hp', category: 'Power', convert: (v) => v / 0.745699872 },
  { id: 'kgfcm2_Pa', label: 'kgf/cm² → Pa', category: 'Pressure', convert: (v) => v * 98066.5 },
  { id: 'Pa_kgfcm2', label: 'Pa → kgf/cm²', category: 'Pressure', convert: (v) => v / 98066.5 },
  { id: 'kgfm_J', label: 'kgf·m → J', category: 'Energy', convert: (v) => v * 9.80665 },
  { id: 'J_kgfm', label: 'J → kgf·m', category: 'Energy', convert: (v) => v / 9.80665 },
  { id: 'lbfin2_kPa', label: 'psi → kPa', category: 'Pressure', convert: (v) => v * 6.894757293 },
  { id: 'kPa_lbfin2', label: 'kPa → psi', category: 'Pressure', convert: (v) => v / 6.894757293 },
  { id: 'F_C', label: '°F → °C', category: 'Temperature', convert: (v) => ((v - 32) * 5) / 9 },
  { id: 'C_F', label: '°C → °F', category: 'Temperature', convert: (v) => (v * 9) / 5 + 32 },
  { id: 'J_cal', label: 'J → cal', category: 'Energy', convert: (v) => v / 4.184 },
  { id: 'cal_J', label: 'cal → J', category: 'Energy', convert: (v) => v * 4.184 },
];
