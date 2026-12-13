export const f1TicketsAfterYouBuyFaq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "Are F1 tickets refundable?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Not if you change your mind or can't go. The F1 ticket store says all sales are final. You may get money back if the event is cancelled, postponed or held behind closed doors, and each race's promoter sets its own rules for that."
      }
    },
    {
      "@type": "Question",
      name: "Are F1 tickets transferable?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "At the F1 ticket store, yes, through the official transfer feature where it's switched on for your race, and you can't charge more than you paid. At Silverstone you send the ticket by email in the Silverstone Tickets app, and the person has 48 hours to accept. At the Red Bull Ring the official pages differ: the 2027 event terms say tickets are strictly non-transferable, and the ticket shop FAQ says you are welcome to pass them on. Check with the promoter before you rely on a transfer."
      }
    },
    {
      "@type": "Question",
      name: "Can I resell my F1 ticket?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Not on unofficial sites or social media, even at face value. The F1 ticket store and Silverstone can cancel tickets sold that way without a refund. The only permitted route is an official resale platform run by the seller. Silverstone's 2027 terms say that as of July 2026 it does not have a ticket resale platform for 2027."
      }
    },
    {
      "@type": "Question",
      name: "What happens to my ticket if the race date changes?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Silverstone says that if the date of an event changes, tickets are issued for the new date, without a refund or exchange for that reason. F1's help pages say you're buying for the event, not for fixed dates."
      }
    },
    {
      "@type": "Question",
      name: "Do I get my booking fee back?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "The F1 ticket store says payment processing costs and shipping fees are non-refundable unless the law says otherwise. Citizens Advice says you might not get booking or card fees back."
      }
    },
    {
      "@type": "Question",
      name: "How do I know a ticket seller is official?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "F1 says genuine tickets come from Formula1.com, race promoters and appointed agents. Start from the race page on formula1.com or the circuit's own site."
      }
    }
  ]
} as const
