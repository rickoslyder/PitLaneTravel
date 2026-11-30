import {
  test,
  expect,
  E2E_FAN_TIPS_ABU_DHABI_NAME,
  E2E_FAN_TIPS_ABU_DHABI_SLUG,
  E2E_FAN_TIPS_LAS_VEGAS_NAME,
  E2E_FAN_TIPS_LAS_VEGAS_SLUG,
  E2E_FAN_TIPS_QATAR_NAME,
  E2E_FAN_TIPS_QATAR_SLUG,
  E2E_RACE_NAME,
  E2E_RACE_SLUG
} from "./fixtures"

async function knowBeforeYouGoFollowsHeroAndPrecedesTickets(
  page: import("@playwright/test").Page
) {
  const order = await page.evaluate(() => {
    const hero = document.querySelector("h1")
    const know = document.querySelector("[data-know-before-you-go]")
    const tips = document.querySelector("[data-fan-tips]")
    const tickets = document.getElementById("tab-content")
    const following = Node.DOCUMENT_POSITION_FOLLOWING
    return {
      knowAfterHero: Boolean(
        hero && know && hero.compareDocumentPosition(know) & following
      ),
      tipsAfterKnow: Boolean(
        know && tips && know.compareDocumentPosition(tips) & following
      ),
      ticketsAfterTips: Boolean(
        tips && tickets && tips.compareDocumentPosition(tickets) & following
      )
    }
  })
  expect(order.knowAfterHero).toBe(true)
  expect(order.tipsAfterKnow).toBe(true)
  expect(order.ticketsAfterTips).toBe(true)
}

test.describe("what fans say", () => {
  test("renders on Qatar, Abu Dhabi, and Las Vegas and stays off another race", async ({
    page
  }) => {
    const qatar = await page.goto(`/races/${E2E_FAN_TIPS_QATAR_SLUG}`)
    expect(qatar?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", { name: E2E_FAN_TIPS_QATAR_NAME, exact: true })
    ).toBeVisible()
    const qatarKnow = page.getByRole("region", {
      name: "Know before you go",
      exact: true
    })
    await expect(qatarKnow).toBeVisible()
    await expect(qatarKnow).toContainText(
      "The 2026 Qatar Grand Prix was Round 22 of the official F1 calendar, with the race on Sunday, November 29, 2026. The 2027 Qatar Grand Prix is on the official F1 calendar as Round 23, December 3–5, 2027, with the race on Sunday, December 5. It's a sprint weekend. Session times are still to be confirmed. Checked November 29, 2026. Check formula1.com before booking non-refundable travel."
    )
    await expect(
      qatarKnow.getByRole("heading", {
        level: 3,
        name: "What you can bring",
        exact: true
      })
    ).toBeVisible()
    await expect(
      qatarKnow.getByText(
        "If you can, book refundable or flexible fares, and a hotel you can cancel for free.",
        { exact: true }
      )
    ).toBeVisible()
    const qatarCalendar = qatarKnow
      .getByRole("link", { name: "formula1.com" })
      .first()
    await expect(qatarCalendar).toHaveAttribute(
      "href",
      "https://www.formula1.com/en/racing/2026"
    )
    await expect(qatarCalendar).toHaveAttribute("target", "_blank")
    await expect(qatarCalendar).toHaveAttribute("rel", "noopener noreferrer")
    const qatarBox = page.getByRole("region", {
      name: "What fans say: Qatar Grand Prix",
      exact: true
    })
    await expect(qatarBox).toBeVisible()
    await expect(
      qatarBox.getByRole("heading", { level: 3, name: "Getting out" })
    ).toBeVisible()
    await expect(qatarBox).not.toContainText("What you can bring")
    await expect(qatarBox).toContainText(
      "In 2025 one fan's five-star Doha hotel booking was cancelled a week before the race, and the same fan passed on reports of another hotel doing the same."
    )
    await expect(qatarBox).toContainText("Fan report · November 2025")
    await expect(qatarBox).not.toContainText("F1 has said it is monitoring")
    await expect(qatarBox).not.toContainText("Sources:")
    await expect(
      qatarBox.getByText(
        "Based on 16 fan reports from r/GrandPrixTravel, November 2024 to November 2025. Last checked October 31, 2026."
      )
    ).toBeVisible()
    const qatarSource = qatarBox
      .getByRole("link", { name: "2024 race thread" })
      .first()
    await expect(qatarSource).toHaveAttribute("href", "https://redd.it/1h4b6e8")
    await expect(qatarSource).toHaveAttribute("target", "_blank")
    await expect(qatarSource).toHaveAttribute("rel", "noopener noreferrer")
    await knowBeforeYouGoFollowsHeroAndPrecedesTickets(page)

    const abuDhabi = await page.goto(`/races/${E2E_FAN_TIPS_ABU_DHABI_SLUG}`)
    expect(abuDhabi?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: E2E_FAN_TIPS_ABU_DHABI_NAME,
        exact: true
      })
    ).toBeVisible()
    const abuDhabiKnow = page.getByRole("region", {
      name: "Know before you go",
      exact: true
    })
    await expect(abuDhabiKnow).toBeVisible()
    await expect(abuDhabiKnow).toContainText(
      "On the official F1 calendar as Round 23, with the race on Sunday, December 6, 2026. Checked November 11, 2026. Check formula1.com before booking non-refundable travel."
    )
    await expect(
      abuDhabiKnow.getByRole("heading", {
        level: 3,
        name: "What you can bring",
        exact: true
      })
    ).toBeVisible()
    await expect(
      abuDhabiKnow.getByText(
        "If you can, book refundable or flexible fares, and a hotel you can cancel for free.",
        { exact: true }
      )
    ).toBeVisible()
    const abuDhabiCalendar = abuDhabiKnow
      .getByRole("link", { name: "formula1.com" })
      .first()
    await expect(abuDhabiCalendar).toHaveAttribute(
      "href",
      "https://www.formula1.com/en/racing/2026"
    )
    await expect(abuDhabiCalendar).toHaveAttribute("target", "_blank")
    await expect(abuDhabiCalendar).toHaveAttribute("rel", "noopener noreferrer")
    const abuDhabiBox = page.getByRole("region", {
      name: "What fans say: Abu Dhabi Grand Prix",
      exact: true
    })
    await expect(abuDhabiBox).toBeVisible()
    await expect(abuDhabiBox).not.toContainText("What you can bring")
    await expect(abuDhabiBox).not.toContainText("F1 has said it is monitoring")
    await expect(
      abuDhabiBox.getByText(
        "Based on reports from 13 fans on r/GrandPrixTravel, December 2024 to February 2026. Last checked October 31, 2026."
      )
    ).toBeVisible()
    const abuDhabiSource = abuDhabiBox
      .getByRole("link", { name: "2026 ticket prices" })
      .first()
    await expect(abuDhabiSource).toHaveAttribute(
      "href",
      "https://redd.it/1qwpnjc"
    )
    await expect(abuDhabiSource).toHaveAttribute("target", "_blank")
    await expect(abuDhabiSource).toHaveAttribute("rel", "noopener noreferrer")
    await knowBeforeYouGoFollowsHeroAndPrecedesTickets(page)

    const lasVegas = await page.goto(`/races/${E2E_FAN_TIPS_LAS_VEGAS_SLUG}`)
    expect(lasVegas?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: E2E_FAN_TIPS_LAS_VEGAS_NAME,
        exact: true
      })
    ).toBeVisible()
    const lasVegasKnow = page.getByRole("region", {
      name: "Know before you go",
      exact: true
    })
    await expect(lasVegasKnow).toBeVisible()
    await expect(lasVegasKnow).toContainText(
      "The 2026 Las Vegas Grand Prix was Round 21 of the official F1 calendar, with the race on Saturday, November 21, 2026, at 20:00 local time. The 2027 Las Vegas Grand Prix is on the official F1 calendar as Round 22, November 18–20, 2027, with the race on Saturday, November 20. Session times are still to be confirmed. Checked November 29, 2026. Check formula1.com before booking non-refundable travel."
    )
    await expect(
      lasVegasKnow.getByRole("heading", { level: 3, name: "Entry times" })
    ).toBeVisible()
    const lasVegasBox = page.getByRole("region", {
      name: "What fans say: Las Vegas Grand Prix",
      exact: true
    })
    await expect(lasVegasBox).toBeVisible()
    await expect(
      lasVegasBox.getByRole("heading", { level: 3, name: "Getting out" })
    ).toBeVisible()
    await expect(lasVegasBox).not.toContainText(/\[L?\d+\]/)
    await expect(lasVegasBox).not.toContainText("F1 has said it is monitoring")
    const lasVegasSource = lasVegasBox
      .getByRole("link", { name: "2024 race thread" })
      .first()
    await expect(lasVegasSource).toHaveAttribute(
      "href",
      "https://redd.it/1gz5qv9"
    )
    await expect(lasVegasSource).toHaveAttribute("target", "_blank")
    await expect(lasVegasSource).toHaveAttribute("rel", "noopener noreferrer")
    const lasVegasGuide = lasVegasKnow
      .getByRole("link", { name: "Las Vegas Grand Prix, 2026 A–Z Guide" })
      .first()
    await expect(lasVegasGuide).toHaveAttribute(
      "href",
      "https://f1lasvegasgp.com/plan/f1-az-guide/"
    )
    await knowBeforeYouGoFollowsHeroAndPrecedesTickets(page)

    const other = await page.goto(`/races/${E2E_RACE_SLUG}`)
    expect(other?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", { name: E2E_RACE_NAME, exact: true })
    ).toBeVisible()
    await expect(
      page.getByRole("region", { name: /^What fans say:/ })
    ).toHaveCount(0)
    await expect(
      page.getByRole("region", { name: "Know before you go", exact: true })
    ).toHaveCount(0)
  })
})

test.describe("grandstand fans say", () => {
  test("renders fan lines on the grandstand pages and leaves the gaps blank", async ({
    page
  }) => {
    const silverstone = await page.goto(
      "/circuits/silverstone-circuit/grandstands"
    )
    expect(silverstone?.ok()).toBeTruthy()
    await expect(
      page.getByRole("heading", {
        name: "Best grandstands at Silverstone Circuit",
        exact: true
      })
    ).toBeVisible()
    const landostand = page.locator(
      '[data-grandstand-name="Landostand (Stowe)"]'
    )
    await expect(landostand).toContainText(
      "One fan called it one of the best seats at the circuit, said they paid about £600, and said its price wasn't dynamic. The downside: it's on the opposite side from the coaches."
    )
    await expect(landostand).toContainText("Fan report · 2026")
    const landoSource = landostand.getByRole("link", { name: "Reddit" })
    await expect(landoSource).toHaveAttribute(
      "href",
      "https://www.reddit.com/comments/1waka4w/_/p8iohh1/"
    )
    await expect(landoSource).toHaveAttribute("target", "_blank")
    await expect(landoSource).toHaveAttribute("rel", "noopener noreferrer")

    const montreal = await page.goto(
      "/circuits/circuit-gilles-villeneuve/grandstands"
    )
    expect(montreal?.ok()).toBeTruthy()
    const gs1 = page.locator(
      '[data-grandstand-name="Grandstand 1 (Start-finish straight)"]'
    )
    await expect(gs1).toContainText(
      "with a view over the grille and onto the track."
    )
    const montrealNote = page.locator("[data-fans-say-circuit]")
    await expect(montrealNote).toContainText(
      "General admission: another first-timer found a big grassy patch near GS34 with a clear view at the fence."
    )
    await expect(montrealNote).toContainText("What fans say")
    for (const name of [
      "Grandstand 34 (hairpin — panoramic)",
      "Platine (Senna S, T1–2)"
    ]) {
      const card = page.locator(`[data-grandstand-name="${name}"]`)
      await expect(card).toBeVisible()
      await expect(card.locator("[data-fans-say]")).toHaveCount(0)
    }

    const spa = await page.goto(
      "/circuits/circuit-de-spa-francorchamps/grandstands"
    )
    expect(spa?.ok()).toBeTruthy()
    const combes = page.locator('[data-grandstand-name="Combes (1-4)"]')
    await expect(combes).toBeVisible()
    await expect(combes.locator("[data-fans-say]")).toHaveCount(0)
    const silver3 = page.locator('[data-grandstand-name="Silver 3 (Pouhon)"]')
    await expect(silver3.locator("[data-fans-say]")).toBeVisible()
    await expect(silver3).toContainText("Silver 3, 5 and 6")
    await expect(page.locator("[data-fans-say-circuit]")).toContainText(
      "a stand for fans aged 17–27"
    )

    const yas = await page.goto("/circuits/yas-marina-circuit/grandstands")
    expect(yas?.ok()).toBeTruthy()
    const yasNote = page.locator("[data-fans-say-circuit]")
    await expect(yasNote).toContainText("What fans say")
    await expect(yasNote).toContainText("Fan report · 2025")
    await expect(yasNote).not.toContainText("official F1 calendar")
    await expect(yasNote).not.toContainText("PitLane Travel note")

    const lusail = await page.goto(
      "/circuits/lusail-international-circuit/grandstands"
    )
    expect(lusail?.ok()).toBeTruthy()
    await expect(page.locator("[data-fans-say-circuit]")).toHaveCount(0)

    for (const pathname of [
      "/circuits/silverstone-circuit/grandstands",
      "/circuits/circuit-gilles-villeneuve/grandstands",
      "/circuits/circuit-de-spa-francorchamps/grandstands",
      "/circuits/yas-marina-circuit/grandstands",
      "/circuits/lusail-international-circuit/grandstands"
    ]) {
      const response = await page.goto(pathname)
      expect(response?.ok()).toBeTruthy()
      const body = await page.locator("body").innerText()
      expect(body.toLowerCase()).not.toContain("1v1giqt")
      expect(body.toLowerCase()).not.toContain("silver 1")
      expect(body.toLowerCase()).not.toContain("gpticketshop")
      expect(body.toLowerCase()).not.toContain("abudhabi.gp")
      expect(body.toLowerCase()).not.toContain("abu_dhabi_gp_2025")
      expect(body.toLowerCase()).not.toContain("anpr")
      expect(body).not.toContain("F1 has confirmed")
      expect(body).not.toContain("F1 has said it is monitoring")
    }
  })
})
