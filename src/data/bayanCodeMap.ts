export const BAYAN_CODE_MAP: Record<string, string> = {
  '26': 'Maintenance',
  '34': 'ALEX',
  'CIT': 'Auto Motive',
  'BMW': 'Auto Motive',
  'ELN': 'Auto Motive',
  '29': 'ALEX',
  '30': 'ALEX',
  '31': 'ALEX',
  '32': 'ALEX',
  '33': 'ALEX',
  'B01': 'Showroom',
  'B02': 'Banks',
  'B04': 'Private Contractor',
  'B05': 'Companies',
  'B07': 'Medical &Educational',
  'B11': 'Army',
  'B13': 'Mega Projects',
  'B24': 'Home',
  'GA': 'The Best',
  'GB': 'The Best',
  'GC': 'The Best',
  'B21': 'Export',
  'EGA': 'Auto Motive',
  'ESA': 'Auto Motive',
  'GEL': 'Auto Motive',
  'GM': 'Auto Motive',
  'KAS': 'Auto Motive',
  'ZEM': 'Auto Motive',
  'SUZ': 'Auto Motive',
  'MER': 'Auto Motive',
  'NIS': 'Auto Motive',
  'OTH': 'Auto Motive',
  'CHE': 'Auto Motive',
  'TOY': 'Auto Motive',
  'B23': 'Export',
  'B14': 'Export',
  'B22': 'Export',
  '40': 'Export',
};

/**
 * Translates raw code to human friendly name if available in table.
 */
export function mapBayanCode(raw: string): string {
  if (!raw) return raw;
  const str = String(raw).trim();
  if (!str) return raw;

  // Direct lookup
  if (BAYAN_CODE_MAP[str]) return BAYAN_CODE_MAP[str];

  // Uppercase lookup
  const upper = str.toUpperCase();
  if (BAYAN_CODE_MAP[upper]) return BAYAN_CODE_MAP[upper];

  return raw;
}

/**
 * Resolves Sales Group based on customer code ranges or sales group code mapping:
 * - Code in range 4000000 to 40000200 => "Sister Companies"
 * - Code in range 3000000 to 3099999 => "Employees"
 * - Otherwise maps rawGroup using code map
 */
export function resolveBayanSalesGroup(rawGroup: string, custCode?: string): string {
  if (custCode) {
    const numMatch = String(custCode).match(/\d+/);
    if (numMatch) {
      const numVal = parseInt(numMatch[0], 10);
      if (numVal >= 4000000 && numVal <= 40000200) {
        return 'Sister Companies';
      }
      if ((numVal >= 3000000 && numVal <= 3099999) || numVal === 3108333) {
        return 'Employees';
      }
    }
  }

  if (rawGroup) {
    const groupNumMatch = String(rawGroup).match(/\d+/);
    if (groupNumMatch) {
      const gNum = parseInt(groupNumMatch[0], 10);
      if (gNum >= 4000000 && gNum <= 40000200) {
        return 'Sister Companies';
      }
      if ((gNum >= 3000000 && gNum <= 3099999) || gNum === 3108333) {
        return 'Employees';
      }
    }
  }

  return mapBayanCode(rawGroup || '');
}
