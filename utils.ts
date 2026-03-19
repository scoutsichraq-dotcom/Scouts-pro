export const toLatinNumerals = (str: string | number | undefined | null): string => {
  if (str === undefined || str === null) return '';
  const s = typeof str === 'number' ? str.toString() : str;
  return s.replace(/[٠-٩]/g, (d) => {
    return String.fromCharCode(d.charCodeAt(0) - 1584);
  });
};
