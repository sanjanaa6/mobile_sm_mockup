/**
 * Vehicle API Utilities
 */

/**
 * Validates Indian vehicle plate number format.
 * Supports: MH12AB1234, MH-12-AB-1234, MH 12 AB 1234
 */
export function isValidPlateFormat(plate: string): boolean {
  const plateRegex = /^[A-Z]{2}[-\s]?[0-9]{1,2}[-\s]?[A-Z]{1,2}[-\s]?[0-9]{1,4}$/i;
  return plateRegex.test(plate.trim());
}
