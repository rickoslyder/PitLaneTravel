const units =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const tens =
  "zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const months =
  "january february march april may june july august september october november december".split(
    " ",
  );
const days = "monday tuesday wednesday thursday friday saturday sunday".split(
  " ",
);
const month = months.join("|");
const day = days.join("|");

function normalize(input: string) {
  const text = input
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[’']s\b/g, "")
    .replace(/[’']/g, "")
    .replace(/\b(?:twenty[ -]first)\b/g, "21")
    .replace(/\b(?:september|sept)\b/g, "september")
    .replace(/\b(\d{1,2}):([0-5]\d):00\b/g, "$1:$2")
    .replace(/[-–—]/g, " ")
    .replace(/\b([ap])\.?\s*m\.?\b/g, "$1m")
    .replace(/\b(?:us|u\.s\.)\s*\$/g, " usd ")
    .replace(/\$/g, " usd ")
    .replace(/€/g, " eur ")
    .replace(/£/g, " gbp ")
    .replace(/\b(?:us|u\.s\.)\s+dollars?\b/g, "dollars")
    .replace(/\b(usd|eur|cad|gbp)(?=\d)/g, "$1 ")
    .replace(/\b(\d+)(st|nd|rd|th)\b/g, "$1")
    .replace(/\b(\d+)\.00\b/g, "$1")
    .replace(
      /\b(?:twenty twenty|two thousand (?:and )?twenty) (six|seven)\b/g,
      (_, n) => String(2020 + units.indexOf(n)),
    )
    .replace(/\b[a-z]+\b/g, (w) => {
      if (units.includes(w)) return String(units.indexOf(w));
      if (tens.includes(w)) return String(tens.indexOf(w) * 10);
      return [...months, ...days].find((n) => n.slice(0, 3) === w) ?? w;
    })
    .replace(/\b([2-9])0 ([1-9])\b/g, "$1$2")
    .replace(/\b(\d+)\s+dollars?\b/g, "usd $1")
    .replace(/\b(\d+)\s+usd\b/g, "usd $1")
    .replace(
      /\b(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/g,
      (_, h, m, p) => `${Number(h)}:${m ?? "00"}${p}`,
    )
    .replace(
      /\b(\d{1,2}):(\d\d)\b/g,
      (_, h, m) =>
        `${Number(h) % 12 || 12}:${m}${Number(h) < 12 ? "am" : "pm"}`,
    )
    .replace(/(\d)\.(?=\d)/g, "$1point")
    .replace(/[^\p{L}\d:]+/gu, " ")
    .replace(/:(?!\d)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(new RegExp(`\\b(\\d{1,2}) (?:of )?(${month})\\b`, "g"), "$2 $1")
    .replace(/\b(single|1) day\b/g, "single day")
    .replace(/\bga\b/g, "general admission")
    .replace(
      /\b(?:available now|now available|currently available|already available|on sale now|now on sale|currently on sale|available for purchase|already on sale)\b/g,
      "on sale",
    )
    .replace(/\b(?:are|is) available (?:at|for) usd/g, "on sale for usd")
    .replace(
      /\b(?:new years? (?:of |in )?2027|2027 new year)\b/g,
      "new year 2027",
    )

    .replace(
      /\b(?:no|without|not|isnt|hasnt|havent|dont|unknown|unavailable|unconfirmed|unannounced|yet to be|cant)\b/g,
      "unknown",
    );
  return text.trim();
}

function contains(text: string, fragment: string) {
  return ` ${text} `.includes(` ${fragment} `);
}

// Compare typed values as units. A year cannot supply a price, nor a day a clock time.
function values(text: string) {
  const tokens =
    text.match(
      /\b(?:usd|eur|gbp|cad) \d+(?:point\d+)?|\b\d+:\d\d[ap]m\b|\b\d+(?:point\d+)?\b/g,
    ) ?? [];
  const dates =
    text.match(new RegExp(`\\b(?:${month}) \\d{1,2}\\b`, "g")) ?? [];
  const labels =
    text.match(
      new RegExp(
        `\\b(?:${month}|${day}|utc|gmt|pst|pdt|est|edt|jst|cet|bst)\\b`,
        "g",
      ),
    ) ?? [];
  return [...tokens, ...dates, ...labels];
}

const filler = new Set(["at", "on", "the", "of", "in", "a", "an"]);
function contentTokens(text: string) {
  return text.split(" ").filter((word) => word && !filler.has(word));
}

// Preserve literal wording before number, negation and availability substitutions.
function literalWords(value: string) {
  return value
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

const statusWords =
  /\b(?:now|today|currently|already|still|just|soon|tomorrow|yesterday|tonight|immediately|recently|presently|upcoming|open|opens|opened|opening|closed|closes|closing|available|unavailable|live|confirmed|unconfirmed|cancelled|postponed|delayed|sold out|on sale|right now|this (?:week|weekend|month|year)|next (?:week|weekend|month|year))\b/g;

function addedStatus(reply: string, source: string) {
  const original = literalWords(source);
  return (literalWords(reply).match(statusWords) ?? []).some(
    (word) => !contains(original, word),
  );
}

// Labels are acceptable only at field boundaries. Keep every word within each field.
function matchesGuide(reply: string, results: string[]) {
  let remaining = literalWords(reply);
  function take(field: string, labels: string[]) {
    const expected = literalWords(field);
    for (const label of labels) {
      const prefix = label + expected;
      if (remaining === prefix || remaining.startsWith(`${prefix} `)) {
        remaining = remaining.slice(prefix.length).trimStart();
        return true;
      }
    }
    return false;
  }
  for (const result of results) {
    for (const record of result.split("\n")) {
      const split = record.indexOf(" — ");
      if (split < 0) {
        if (!take(record, [""])) return false;
        continue;
      }
      if (
        !take(record.slice(0, split), [
          "",
          "found ",
          "title ",
          "the guide ",
          "found title ",
          "found the guide ",
          "the guide title ",
        ])
      )
        return false;
      if (
        !take(record.slice(split + 3), [
          "",
          "description ",
          "it covers ",
          "the guide covers ",
        ])
      )
        return false;
    }
  }
  return remaining === "";
}

function addsGap(reply: string, source: string) {
  const gap =
    /\b(?:does not|doesnt|didnt|no|not|without|lacks?|missing|omits?|unavailable|unannounced|unspecified|unknown|dont have|hasnt|isnt|havent|cant find|nothing about)\b/i;
  return reply.split(/[.!?]+(?:\s+|$)|\n/).some((sentence) => {
    const plain = sentence.replace(/[’']/g, "");
    return gap.test(plain) && !contains(source, normalize(sentence));
  });
}

export function replyFailure(
  reply: string,
  results: string[],
  question = "",
  required: string[] = [],
  guideSearch = /\bguides?\b/i.test(question) ||
    results.some((r) => r.includes(" — ")),
) {
  const text = normalize(reply);
  if (!results.length) return "No lookup result received";
  if (!text) return "Empty reply";
  const rawSource = results.join(" ");
  if (addedStatus(reply, rawSource))
    return guideSearch
      ? "Unsupported guide status or time wording"
      : "Unsupported status or time wording";
  const source = normalize(rawSource);
  const allowed = new Set([...values(source), ...values(normalize(question))]);
  const unsupported = values(text).find((v) => !allowed.has(v));
  if (unsupported) return "Unsupported number, date, time, zone or price";

  for (const claim of text.match(
    /\b(sold out|free|cancelled|postponed|delayed|discount|guaranteed|refundable|vip|fees included|includes parking|reserved seats?|grandstand)\b/g,
  ) ?? [])
    if (!contains(source, claim)) return "Unsupported claim";
  const replyTokens = new Set(contentTokens(text));
  const sourceTokens = new Set(contentTokens(source));
  for (const fragment of required) {
    const tokens = contentTokens(normalize(fragment));
    if (!tokens.every((t) => sourceTokens.has(t)))
      return `Lookup lacks required fact “${fragment}”`;
    if (!tokens.every((t) => replyTokens.has(t)))
      return `Reply lacks required fact “${fragment}”`;
  }
  if (guideSearch) {
    if (matchesGuide(reply, results)) return undefined;
    return addsGap(reply, source)
      ? "Added a gap absent from the guide record"
      : "Guide reply differs from the supplied title and description";
  }
  if (text === source) return undefined;
  if (!source.includes("unknown") && addsGap(reply, source))
    return "Added a gap absent from the lookup";
  if (!matchesRecord(text, source, question, required.length > 0))
    return "Incomplete or contradictory record details or missing-item wording";
  return undefined;
}

export function verifiedReply(...args: Parameters<typeof replyFailure>) {
  return replyFailure(...args) === undefined;
}

function matchesRecord(
  text: string,
  source: string,
  question: string,
  hasRequirements: boolean,
) {
  const has = (fragment: string) => contains(text, normalize(fragment));
  if (
    source.includes("3 day general admission") &&
    source.includes("single day")
  ) {
    const price = source.match(/usd \d+/)?.[0];
    const gap = text.indexOf("unknown");
    const [offer, singleDay] = text.split("single day");
    if (
      !singleDay ||
      /^(?: tickets?)? (?:are |is )?on sale (?:now|already|today|for)/.test(
        singleDay,
      )
    )
      return false;
    if (!price || !contains(offer, price)) return false;
    if (
      !contains(offer, "on sale") ||
      !contains(offer, "3 day") ||
      !contains(offer, "general admission")
    )
      return false;
    return (
      has("single day") &&
      has("new year 2027") &&
      gap > text.indexOf("single day") &&
      gap > text.indexOf(price) &&
      gap > text.indexOf("new year 2027") &&
      /\bdate(s)?\b/.test(text) &&
      !/unknown (?:yet )?on sale/.test(text)
    );
  }
  if (source.includes("race start") && source.includes("other session times")) {
    const local = source.split("race start ")[1].split(" time ")[0];
    const zone = local.split(/[ap]m /).at(-1);
    return (
      values(local).every((v) => contains(text, v)) &&
      !!zone &&
      (has(`${zone} time`) || (has(zone) && has("local time"))) &&
      text.indexOf("unknown") >
        text.indexOf(local.match(/\d+:\d\d[ap]m/)?.[0] ?? "") &&
      /\bsessions?\b/.test(text)
    );
  }
  if (
    source.includes("race day") &&
    source.includes("unknown have the start time")
  ) {
    return (
      values(source).every((v) => contains(text, v)) &&
      has("unknown") &&
      has("time")
    );
  }
  if (hasRequirements) return true;
  if (source.includes("qualifying") && /qualifying/i.test(question)) {
    const qualifying = source.split("qualifying ")[1]?.split(" time ")[0];
    if (qualifying)
      return (
        has("qualifying") &&
        has("Abu Dhabi time") &&
        values(qualifying).every((v) => contains(text, v))
      );
  }
  // For unscripted records keep the named facts and quantities while allowing word order changes.
  const words = source
    .split(" ")
    .filter(
      (w) =>
        w.length > 3 &&
        !/^(that|have|will|from|with|this|were|starts|race|your|only|time|times|there|they|when|also|been|which|their|than|then)$/.test(
          w,
        ),
    );
  return (
    words.length > 0 &&
    words.every(has) &&
    values(source).every((v) => contains(text, v))
  );
}
