export type WhatFansSayLink = {
  text: string
  url: string
}

export type WhatFansSayCredit = {
  label: string
  links: WhatFansSayLink[]
}

export type WhatFansSayItem = {
  text: string
  credit: WhatFansSayCredit
}

export type WhatFansSayBlock = {
  raceSlug: string
  heading: string
  items: WhatFansSayItem[]
  footer?: string
}

const BAHRAIN: WhatFansSayBlock = {
  raceSlug: "bahrain-grand-prix-2027-f1-2027",
  heading: "What fans say: Bahrain Grand Prix",
  items: [
    {
      text: "Fans at the 2025 race said getting out was the weak point, especially on Friday and Saturday. They described a disorganised shuttle exit, waits of more than an hour and hunting for the right bus. One said that once they asked staff, they never waited more than about five minutes.",
      credit: {
        label: "Fan report · April 2025 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jydi1m/_/mmystq8/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1jydi1m/_/mmz3tuv/"
          },
          {
            text: "post 3",
            url: "https://www.reddit.com/comments/1jydi1m/_/mmxq6uf/"
          }
        ]
      }
    },
    {
      text: "Not everyone had trouble. One fan at the 2025 race found the shuttles frequent and entry fast, and said it never felt chaotic.",
      credit: {
        label: "Fan report · April 2025 · ",
        links: [
          {
            text: "Reddit",
            url: "https://www.reddit.com/comments/1kag6tj/"
          }
        ]
      }
    },
    {
      text: "Fans at the 2025 race, in heat above 30°C, said there was too little shade and that drinking water was sometimes hot, had a queue or briefly ran out. One said more shade and water stations were added by Saturday.",
      credit: {
        label: "Fan report · April 2025 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jydi1m/_/mmystq8/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1jydi1m/_/mmz3tuv/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race said a taxi from the circuit with no meter on tried to charge about three and a half times the fare for the same trip in the other direction, and the police were involved. In later comments, the same fan said ride-hail cars weren't let in on Sunday night, when taxis were given priority, and that on Saturday a hotel car could get no closer than about 1.4 miles.",
      credit: {
        label: "Fan report · April 2025 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jwum9t/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1jwum9t/_/mn1qphx/"
          },
          {
            text: "post 3",
            url: "https://www.reddit.com/comments/1jwum9t/_/mms0j0z/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race sat at Turn 1 and said it gave a good view of the corner.",
      credit: {
        label: "Fan report · April 2025 · ",
        links: [
          {
            text: "r/GrandPrixTravel",
            url: "https://www.reddit.com/comments/1jydi1m/_/mn359ou/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race found their hotel wasn't on that year's race shuttle route, having chosen it from the previous year's list. Another fan, writing in October 2026, said the list is usually updated every year and that you don't need to be a guest to use a listed hotel's shuttle. That is one fan's claim, not an official rule.",
      credit: {
        label: "Fan report · April 2025 and October 2026 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jydi1m/_/mn359ou/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1x49lf8/_/pfi2hqj/"
          }
        ]
      }
    }
  ],
  footer:
    "Based on 9 fan posts on Reddit, 8 of them on r/GrandPrixTravel, April 2025 to October 2026, about the 2025 race. Last checked November 29, 2026."
}

const SAUDI_ARABIA: WhatFansSayBlock = {
  raceSlug: "saudi-arabian-grand-prix-2027-f1-2027",
  heading: "What fans say: getting to the circuit",
  items: [
    {
      text: "One fan at the 2025 race said the best plan was to be dropped off at Red Sea Mall, get something to eat and walk over, then leave as early as you're willing to and take a state taxi. They were about 6 miles from the circuit, and said to expect 100 SAR.",
      credit: {
        label: "Fan report · April 2025 · ",
        links: [
          {
            text: "r/GrandPrixTravel",
            url: "https://www.reddit.com/comments/1k4ktz8/_/mob2blc/"
          }
        ]
      }
    }
  ],
  footer:
    "Based on 1 fan post on r/GrandPrixTravel, April 2025, about the 2025 race. Last checked November 29, 2026."
}

const AUSTRALIA: WhatFansSayBlock = {
  raceSlug: "australian-grand-prix-2027-f1-2027",
  heading: "What fans say: Australian Grand Prix",
  items: [
    {
      text: "Fans at the 2026 race said Anzac Station worked well. One never waited more than three minutes to get on a train, and another said getting the train to Anzac had made the trip much better.",
      credit: {
        label: "Fan report · March 2026 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1rscsff/_/oa66sdz/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1rscsff/_/oacbdz9/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race recommended going in through Gate 10 to avoid a massive queue at entry. A fan at the 2026 race stayed in Collingwood and took the 246 bus direct to Gate 10.",
      credit: {
        label: "Fan report · March 2025 and March 2026 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jcn0zq/_/midphm3/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1rscsff/_/oa6mcgp/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race said the weather on race day, with rain followed by cold down to 12°C (54°F) and mud, made the grandstands miserable. A fan at the 2026 race found their seat in the Senna stand was under cover.",
      credit: {
        label: "Fan report · March 2025 and March 2026 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jcn0zq/_/mid7k8l/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1rscsff/_/oa71z4r/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race said general admission meant arriving very early to get a good spot, so they have bought grandstand seats since. A fan at the 2026 race said general admission was fine, but they would do everything they could to avoid it the next year.",
      credit: {
        label: "Fan report · March 2025 and March 2026 · r/GrandPrixTravel: ",
        links: [
          {
            text: "post 1",
            url: "https://www.reddit.com/comments/1jcn0zq/_/midphm3/"
          },
          {
            text: "post 2",
            url: "https://www.reddit.com/comments/1rscsff/_/oa66sdz/"
          }
        ]
      }
    }
  ],
  footer:
    "Based on 6 fan posts on r/GrandPrixTravel, March 2025 and March 2026, about the 2025 and 2026 races. Last checked November 29, 2026."
}

const JAPAN: WhatFansSayBlock = {
  raceSlug: "japanese-grand-prix-2027-f1-2027",
  heading: "What fans say: Japanese Grand Prix",
  items: [
    {
      text: "One fan at the 2026 race said walking from the circuit to Shiroko Station was much quicker than taking the bus or train. They said friends in the taxi and bus queues waited about 2 to 4 hours.",
      credit: {
        label: "Fan report · March 2026 · ",
        links: [
          {
            text: "r/GrandPrixTravel",
            url: "https://www.reddit.com/comments/1s6yf9w/_/od97vxk/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2026 race said the 2026 merchandise was mostly gone a few hours after opening on Friday.",
      credit: {
        label: "Fan report · March 2026 · ",
        links: [
          {
            text: "r/GrandPrixTravel",
            url: "https://www.reddit.com/comments/1s6yf9w/_/odaey74/"
          }
        ]
      }
    },
    {
      text: "One fan at the 2025 race said D stand had a good view of Turn 6, but the screens were a fair way away and hard to see clearly. That is one fan's view, not the circuit's.",
      credit: {
        label: "Fan report · April 2025 · ",
        links: [
          {
            text: "r/GrandPrixTravel",
            url: "https://www.reddit.com/comments/1jsolwz/_/mlp89ks/"
          }
        ]
      }
    }
  ],
  footer:
    "Based on 3 fan posts on r/GrandPrixTravel, April 2025 and March 2026, about the 2025 and 2026 races. Last checked November 29, 2026."
}

const WHAT_FANS_SAY_BY_RACE_SLUG: Record<string, WhatFansSayBlock> = {
  [BAHRAIN.raceSlug]: BAHRAIN,
  [SAUDI_ARABIA.raceSlug]: SAUDI_ARABIA,
  [AUSTRALIA.raceSlug]: AUSTRALIA,
  [JAPAN.raceSlug]: JAPAN
}

export function whatFansSayForRaceSlug(
  slug: string | null | undefined
): WhatFansSayBlock | null {
  if (!slug) return null
  return WHAT_FANS_SAY_BY_RACE_SLUG[slug] ?? null
}
