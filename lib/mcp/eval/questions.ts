/**
 * The standard questions for the MCP server. The offline test runs each call
 * against the tool handlers and checks the facts. After a deploy, ask an
 * outside assistant the same questions and compare its answer with `facts`.
 *
 * `facts` were read from the sourced records (and, for grandstand roofs, the
 * circuit's official pages), not from the tools' own output. Update them when
 * a record changes.
 */

export type EvalCall = {
  tool: string
  arguments: Record<string, unknown>
  /** Each string must appear in the tool's text answer. */
  facts: string[]
}

export type EvalQuestion = {
  id: string
  question: string
  calls: EvalCall[]
}

export const EVAL_QUESTIONS: EvalQuestion[] = [
  {
    id: "spa-adapter-and-packing",
    question: "What adapter and what should I pack for Spa?",
    calls: [
      {
        tool: "get_practicalities",
        arguments: { place: "Spa" },
        facts: ["Type C, E", "230 V", "50 Hz"]
      },
      {
        tool: "get_packing_list",
        arguments: { race: "Spa" },
        facts: ["Waterproof jacket", "Ear protection", "not a forecast"]
      }
    ]
  },
  {
    id: "monza-covered-grandstand",
    question: "Which grandstand at Monza is covered?",
    calls: [
      {
        tool: "compare_grandstands",
        arguments: { circuit: "Monza", cover: "covered" },
        facts: [
          "Grandstand 26 (Laterale Destra): Covered",
          "Grandstand 22 (Parabolica): Covered",
          "Grandstands 18 and 20"
        ]
      }
    ]
  },
  {
    id: "suzuka-april-weather",
    question: "What is the weather usually like at Suzuka in April?",
    calls: [
      {
        tool: "get_weather_outlook",
        arguments: { place: "Suzuka", month: 4 },
        facts: ["This is not a forecast", "1991–2020", "Average high 17°C"]
      }
    ]
  },
  {
    id: "f1-italy-dates",
    question: "When is the Formula 1 race in Italy?",
    calls: [
      {
        tool: "find_races",
        arguments: { series: "f1", country: "Italy" },
        facts: ["Italian Grand Prix", "September 3–5, 2027", "Monza"]
      }
    ]
  },
  {
    id: "japan-gp-overview",
    question: "Tell me about the Japanese Grand Prix weekend.",
    calls: [
      {
        tool: "get_race",
        arguments: { race: "Japanese Grand Prix" },
        facts: ["April 9–11, 2027", "Suzuka", "JPY", "Type A, B"]
      }
    ]
  },
  {
    id: "japan-practicalities-us",
    question: "I'm from the US. Do I need an adapter in Japan?",
    calls: [
      {
        tool: "get_practicalities",
        arguments: { place: "Japan", origin: "US" },
        facts: ["From the US: your plugs fit the sockets", "100 V"]
      }
    ]
  }
]
