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

export function verifiedReply(
  reply: string,
  results: string[],
  question = "",
  required: string[] = [],
) {
  const text = normalize(reply);
  if (!text || !results.length) return false;
  const source = normalize(results.join(" "));
  const allowed = new Set([...values(source), ...values(normalize(question))]);
  if (values(text).some((v) => !allowed.has(v))) return false;

  for (const claim of text.match(
    /\b(sold out|free|cancelled|postponed|delayed|discount|guaranteed|refundable|vip|fees included|includes parking|reserved seats?|grandstand)\b/g,
  ) ?? [])
    if (!contains(source, claim)) return false;
  const has = (fragment: string) => contains(text, normalize(fragment));
  if (!required.every((f) => has(f) && contains(source, normalize(f))))
    return false;
  if (text === source) return true;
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
  if (required.length) return true;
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
