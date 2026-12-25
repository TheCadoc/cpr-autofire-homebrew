// Full Blast rule math. No Foundry globals, so Node can unit-test it.

/** A d6's top face: the cap on modified results and the raw critical threshold. */
const SIX = 6;

/**
 * Rounds a Full Blast costs.
 *
 * @param {number} standardRounds - the native Autofire cost
 * @returns {number}
 */
export function fullBlastRounds(standardRounds) {
  return standardRounds * 2;
}

/**
 * Whether the loaded magazine covers a Full Blast.
 *
 * @param {number} loadedRounds
 * @param {number} standardRounds - the native Autofire cost
 * @returns {boolean}
 */
export function canFullBlast(loadedRounds, standardRounds) {
  return loadedRounds >= fullBlastRounds(standardRounds);
}

/**
 * Damage Full Blast adds: +1 per die it raises, multiplied. A natural 6 is not
 * raised unless `aboveSix`. CPR multiplies the dice and adds other modifiers
 * afterward, so this equals raising each die first.
 *
 * @param {number[]} faces - natural d6 results
 * @param {number} multiplier - CPR's capped Autofire multiplier
 * @param {boolean} aboveSix - whether a die may be raised above 6
 * @returns {number}
 */
export function fullBlastBonus(faces, multiplier, aboveSix) {
  const raised = aboveSix ? faces : faces.filter((face) => face < SIX);
  return raised.length * multiplier;
}

/**
 * Die values Full Blast counts: each natural face plus 1, capped at 6 unless
 * `aboveSix`. Die images keep the natural faces.
 *
 * @param {number[]} faces - natural d6 results
 * @param {boolean} aboveSix - whether a die may be raised above 6
 * @returns {number[]}
 */
export function fullBlastFaces(faces, aboveSix) {
  return faces.map((face) => (aboveSix ? face + 1 : Math.min(face + 1, SIX)));
}

/** CPR's raw damage critical: two or more dice at 6 or more. */
export const RAW_CRITICAL = Object.freeze({
  count: 2,
  op: ">=",
  threshold: SIX,
});

/** The comparisons CPR's `dmg` die modifier accepts. */
const OPERATORS = new Set([">=", ">", "<=", "<", "="]);

/**
 * The critical rule a damage roll carries. CPR's `dmg` die modifier stores it on the damage term as
 * `options.cprDamageCrit = { count, op, threshold }`. Anything missing or malformed means the raw rule.
 *
 * @param {{count?: unknown, op?: unknown, threshold?: unknown}|null|undefined} raw
 * @returns {{count: number, op: string, threshold: number}}
 */
export function criticalRule(raw) {
  if (
    !Number.isInteger(raw?.count) ||
    raw.count < 0 ||
    !Number.isInteger(raw?.threshold)
  ) {
    return RAW_CRITICAL;
  }
  const op = OPERATORS.has(raw.op) ? raw.op : ">=";
  return { count: raw.count, op, threshold: raw.threshold };
}

/**
 * Whether a die result meets a critical rule's comparison.
 *
 * @param {number} result
 * @param {{op: string, threshold: number}} rule
 * @returns {boolean}
 */
function meets(result, { op, threshold }) {
  switch (op) {
    case ">":
      return result > threshold;
    case "<=":
      return result <= threshold;
    case "<":
      return result < threshold;
    case "=":
      return result === threshold;
    default:
      return result >= threshold;
  }
}

/**
 * Whether one die counts toward a damage critical. A natural face that meets
 * the rule always does; a modified die does when `countModified` and its
 * result meets the rule.
 *
 * @param {number} natural - the die's natural face
 * @param {number} modified - the die's result after modifiers
 * @param {boolean} countModified - whether modified dice count
 * @param {{op: string, threshold: number}} [rule] - CPR's critical rule; the raw rule by default
 * @returns {boolean}
 */
export function countsTowardCritical(
  natural,
  modified,
  countModified,
  rule = RAW_CRITICAL,
) {
  return meets(natural, rule) || (countModified && meets(modified, rule));
}

/**
 * CPR's damage critical for a Full Blast: at least `rule.count` dice that
 * count. A count of 0 never crits, as in CPR.
 *
 * @param {number[]} faces - natural d6 results
 * @param {boolean} aboveSix - whether a die may be raised above 6
 * @param {boolean} countModified - whether modified dice count
 * @param {{count: number, op: string, threshold: number}} [rule] - CPR's critical rule; the raw rule by default
 * @returns {boolean}
 */
export function isFullBlastCritical(
  faces,
  aboveSix,
  countModified,
  rule = RAW_CRITICAL,
) {
  if (rule.count === 0) return false;
  const raised = fullBlastFaces(faces, aboveSix);
  const counted = faces.filter((face, i) =>
    countsTowardCritical(face, raised[i], countModified, rule),
  );
  return counted.length >= rule.count;
}
