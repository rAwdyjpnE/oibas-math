/**
 * Flexible math answer normalization & checking for Russian college math inputs.
 * Handles commas vs dots ("2,5" === "2.5"), fractions ("1/2" === "0.5"),
 * unicode minus (− vs -), spaces, braces/parentheses, and numeric tolerance.
 */
export function normalizeMathString(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/−|–|—/g, '-')
    .replace(/×|·/g, '*')
    .replace(/;/g, ',')
    .replace(/\s+/g, '')
    .replace(/(\d),(\d)/g, '$1.$2')
    .replace(/ё/g, 'е');
}

function tryParseNumeric(s: string): number | null {
  const cleaned = s
    .trim()
    .replace(/−|–|—/g, '-')
    .replace(',', '.')
    .replace(/\s+/g, '');

  if (/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return parseFloat(cleaned);
  }
  const fracMatch = cleaned.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = parseFloat(fracMatch[1]);
    const den = parseFloat(fracMatch[2]);
    if (den !== 0) return num / den;
  }
  return null;
}

export function checkAnswer(
  userInput: string,
  acceptedAnswers: string[],
  numericTolerance = 0.02
): boolean {
  if (!userInput.trim()) return false;

  const normUser = normalizeMathString(userInput);
  const normUserNoStars = normUser.replace(/\*/g, '');
  const userNum = tryParseNumeric(userInput);

  for (const acc of acceptedAnswers) {
    const normAcc = normalizeMathString(acc);
    const normAccNoStars = normAcc.replace(/\*/g, '');
    if (normUser === normAcc || normUserNoStars === normAccNoStars) return true;

    // Also compare ignoring outer brackets if set/tuple formatting differs slightly
    if (
      normUserNoStars.replace(/^[{(\[]|[})\]]$/g, '') ===
      normAccNoStars.replace(/^[{(\[]|[})\]]$/g, '')
    ) {
      return true;
    }

    if (userNum !== null) {
      const accNum = tryParseNumeric(acc);
      if (accNum !== null && Math.abs(userNum - accNum) <= numericTolerance) {
        return true;
      }
    }
  }
  return false;
}
