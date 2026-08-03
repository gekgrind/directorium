/**
 * Historical decision seeds — 8 decided queries × 6 stances = 48 votes.
 *
 * Only positions, confidences and copy are authored here. Tallies,
 * verdict decisions, consensus bands, dissent/divergence flags and all
 * analytics are COMPUTED in board-data.ts so the dataset cannot
 * contradict itself.
 */

import type {
  BrainId,
  QueryDomain,
  QueryUrgency,
  VotePosition,
} from "../board-types";

export type StanceSeed = {
  position: VotePosition;
  /** 0..1 */
  confidence: number;
  minutesToDecision: number;
  summary: string;
  considerations: readonly [string, string, string];
  notes: string;
};

export type HistorySeed = {
  id: string;
  question: string;
  context: string;
  domain: QueryDomain;
  urgency: QueryUrgency;
  askedAt: string;
  decidedAt: string;
  brief: string;
  dissentSummary: string | null;
  stances: Record<BrainId, StanceSeed>;
};

export const HISTORY_SEEDS: readonly HistorySeed[] = [
  {
    id: "q-2026-001",
    question: "Raise Architecta Pro from $29 to $49/mo for new signups?",
    context:
      "Churn is flat, NPS is 61, and the last two cohorts converted above forecast. Existing subscribers would be grandfathered for 12 months.",
    domain: "pricing",
    urgency: "standard",
    askedAt: "2026-04-14T09:30:00Z",
    decidedAt: "2026-04-14T16:45:00Z",
    brief:
      "The board approved the increase for new signups with grandfathering. Willingness-to-pay evidence, healthy conversion, and margin expansion outweighed volume risk, which the board judged recoverable within two cohorts.",
    dissentSummary:
      "Paradox voted against, arguing the price move optimizes a funnel the company has not yet saturated, and that the same margin was available through annual-plan mix without touching the sticker.",
    stances: {
      claude: {
        position: "for",
        confidence: 0.72,
        minutesToDecision: 180,
        summary:
          "Pricing below value distorts every downstream signal. Charging what the product is worth is the honest position, and grandfathering keeps faith with early believers.",
        considerations: [
          "Grandfathering preserves trust with existing users",
          "Underpricing distorts roadmap prioritization signals",
          "Premium price commits us to premium support",
        ],
        notes:
          "Would reverse this vote if support quality slips post-increase; the promise implied by $49 is the real commitment here.",
      },
      gemini: {
        position: "for",
        confidence: 0.88,
        minutesToDecision: 95,
        summary:
          "Elasticity from the last price test implies demand drops ~9% against a 69% revenue-per-seat gain. Payback shortens from 7.1 to 4.3 months in every modeled scenario.",
        considerations: [
          "Modeled churn stays under 2.4% monthly",
          "Payback improves to 4.3 months",
          "Break-even holds even at 15% signup drop",
        ],
        notes:
          "Sensitivity range is wide on the SMB segment; recommend a 60-day check against the cohort model before extending to renewals.",
      },
      perplexity: {
        position: "for",
        confidence: 0.7,
        minutesToDecision: 55,
        summary:
          "Every direct competitor repriced upward this year; two sit at $59 with weaker feature depth. As of this week we are the cheapest credible option in the category.",
        considerations: [
          "Category median moved to $54 in March",
          "No competitor undercuts at comparable depth",
          "Review sentiment cites value, not price",
        ],
        notes:
          "Market window matters: repricing while the category moves up reads as normal; doing it alone in six months reads as desperation.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.64,
        minutesToDecision: 40,
        summary:
          "Operationally trivial to ship behind the billing flag, and grandfathering logic already exists. One sprint including the pricing-page rewrite and support macros.",
        considerations: [
          "Billing flag ships in one sprint",
          "Support macros need updating first",
          "Rollback path is clean within 30 days",
        ],
        notes:
          "Sequencing note: announce after the SSO release lands so the increase is paired with visible product motion.",
      },
      mistral: {
        position: "abstain",
        confidence: 0.58,
        minutesToDecision: 130,
        summary:
          "No compliance exposure, but the churn model rests on two cohorts of data. Abstaining rather than blocking: the risk is real yet bounded by the 30-day rollback.",
        considerations: [
          "Two cohorts is thin evidence for elasticity",
          "Rollback contains worst-case damage",
          "Refund-policy wording needs legal review",
        ],
        notes:
          "Flagged for the record: if the rollback window lapses without a cohort review, this abstention should be read as an against.",
      },
      grok: {
        position: "against",
        confidence: 0.66,
        minutesToDecision: 70,
        summary:
          "Everyone is congratulating themselves for raising price on a funnel we have not saturated. The unglamorous answer — annual-plan mix — gets the same margin without spending pricing power we may need later.",
        considerations: [
          "Annual mix yields similar margin quietly",
          "Pricing power is a one-shot resource",
          "Competitor repricing invites undercutting entrants",
        ],
        notes:
          "Inverted test the board skipped: if we were entering this market today, would we price at $49? If yes, fine — but nobody ran that argument.",
      },
    },
  },
  {
    id: "q-2026-002",
    question: "Enter the EU market in Q3 or defer to 2027?",
    context:
      "Inbound from Germany and the Netherlands is 11% of signups with zero localized effort. GDPR data-residency work is scoped at six engineer-weeks.",
    domain: "go-to-market",
    urgency: "standard",
    askedAt: "2026-04-28T08:15:00Z",
    decidedAt: "2026-04-28T17:20:00Z",
    brief:
      "The board rejected Q3 entry and deferred to 2027. Unresolved data-residency work, support coverage gaps, and a fragile hiring plan outweighed genuine market pull; the board committed to revisiting with a staffed compliance plan in January.",
    dissentSummary:
      "Velocity and Forge dissented. Velocity argued the organic pull is a closing window with two competitors already localizing; Forge held that six engineer-weeks was overstated and the work fit in Q3 with the current team.",
    stances: {
      claude: {
        position: "against",
        confidence: 0.68,
        minutesToDecision: 195,
        summary:
          "Serving EU users under-provisioned means making privacy promises we cannot yet keep. Entering a market is an obligation, not an experiment, and obligations need standing infrastructure.",
        considerations: [
          "Privacy commitments must precede marketing",
          "Support hours cannot cover CET today",
          "A withdrawn launch damages trust doubly",
        ],
        notes:
          "The principle is symmetry: we should enter when we can serve an EU customer as well as a domestic one, and no sooner.",
      },
      gemini: {
        position: "against",
        confidence: 0.77,
        minutesToDecision: 110,
        summary:
          "CAC for localized EU acquisition models at 2.3× domestic with an 11-month payback at current pricing. The 11% organic inbound is exactly the argument for waiting — it converts free.",
        considerations: [
          "Localized CAC models at 2.3× domestic",
          "Organic inbound converts without spend",
          "FX and VAT overhead cuts margin 6%",
        ],
        notes:
          "The organic cohort's retention matches domestic, which is the strongest signal here — it will still be true in January.",
      },
      perplexity: {
        position: "for",
        confidence: 0.81,
        minutesToDecision: 45,
        summary:
          "Two direct competitors opened EU data regions this quarter and a third is hiring in Berlin. The organic pull we are celebrating is the part of the window that has not closed yet.",
        considerations: [
          "Two competitors localized this quarter",
          "German-language search volume up 40% YoY",
          "First localized mover owns the category press",
        ],
        notes:
          "Dissent recorded: by 2027 this is a defensive move at a higher price. The evidence for the window is current, cited, and unrebutted.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.62,
        minutesToDecision: 50,
        summary:
          "The six-engineer-week estimate double-counts the residency work already done for SOC 2. Realistic scope is half that, and it fits Q3 without displacing the roadmap.",
        considerations: [
          "Residency work overlaps SOC 2 scope",
          "Q3 capacity absorbs three engineer-weeks",
          "Phased launch limits support exposure",
        ],
        notes:
          "Dissent noted on scope, not strategy: if the board's concern is support coverage, a soft launch without marketing solves it.",
      },
      mistral: {
        position: "against",
        confidence: 0.84,
        minutesToDecision: 145,
        summary:
          "GDPR exposure without a designated EU representative and DPA templates is not a calculated risk, it is an unpriced one. Six engineer-weeks covers residency, not the compliance perimeter around it.",
        considerations: [
          "No EU representative appointed yet",
          "DPA templates unreviewed by counsel",
          "Fines scale on global revenue, not EU",
        ],
        notes:
          "Blocking conditions are enumerable and cheap relative to exposure: representative, DPAs, breach-notification runbook. Clear those and I flip.",
      },
      grok: {
        position: "abstain",
        confidence: 0.52,
        minutesToDecision: 85,
        summary:
          "Both camps are right and neither will admit it. The window is real and the readiness gap is real; the honest position is that this decision is being made two quarters too late to be clean.",
        considerations: [
          "Both narratives survive scrutiny",
          "The real failure was Q1 inaction",
          "Forcing a vote now rewards neither",
        ],
        notes:
          "Abstaining as protest against the framing: the actionable question was never Q3-versus-2027, it was why compliance wasn't started when inbound hit 8%.",
      },
    },
  },
  {
    id: "q-2026-003",
    question: "Hire two enterprise SDRs now or wait for the Series A?",
    context:
      "Founder-led sales closed four mid-market logos last quarter. Runway is 14 months at current burn; each SDR adds ~$9k/mo fully loaded.",
    domain: "hiring",
    urgency: "standard",
    askedAt: "2026-05-12T10:00:00Z",
    decidedAt: "2026-05-12T18:30:00Z",
    brief:
      "The board rejected hiring ahead of the raise. With no repeatable sales playbook documented, SDRs would scale founder intuition rather than a process; the board directed that the playbook be written first and the hires revisited at term-sheet stage.",
    dissentSummary:
      "Forge dissented, arguing the playbook only gets written under the pressure of people executing it, and that waiting guarantees the Series A story lacks a pipeline multiple.",
    stances: {
      claude: {
        position: "against",
        confidence: 0.63,
        minutesToDecision: 160,
        summary:
          "Hiring people into a process that exists only in the founder's head sets them up to fail. The responsible sequence is codify first, then delegate.",
        considerations: [
          "No documented playbook to onboard against",
          "Early hires deserve conditions to succeed",
          "Runway pressure compounds hiring mistakes",
        ],
        notes:
          "Two quota-carrying humans should not be the experiment that discovers whether our sales motion is repeatable.",
      },
      gemini: {
        position: "against",
        confidence: 0.82,
        minutesToDecision: 90,
        summary:
          "At $18k/mo combined, the hires cut runway by 1.6 months against an unmodeled pipeline contribution. Every version of the model says the same money buys more certainty post-raise.",
        considerations: [
          "Runway drops 14 to 12.4 months",
          "SDR ramp is two quarters to quota",
          "Pipeline math is founder-anecdote, not data",
        ],
        notes:
          "If the round slips two quarters, this decision is the difference between negotiating and needing. That asymmetry drives the vote.",
      },
      perplexity: {
        position: "against",
        confidence: 0.61,
        minutesToDecision: 65,
        summary:
          "SDR-first motions are underperforming across the category right now; three comparable companies publicly walked back outbound teams this year in favor of founder-led plus PLG.",
        considerations: [
          "Category-wide outbound reply rates falling",
          "Comparable companies reversed SDR bets",
          "Founder-led close rate is our outlier stat",
        ],
        notes:
          "The current evidence says our founder-led close rate is the anomaly worth protecting, not diluting.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.71,
        minutesToDecision: 35,
        summary:
          "Playbooks get written by running plays. Hire one SDR now against a 90-day documented-process goal, second after the raise — the sequencing risk everyone fears is solvable with a milestone.",
        considerations: [
          "Process emerges from execution pressure",
          "One-hire compromise halves the burn cost",
          "Series A story needs pipeline multiple",
        ],
        notes:
          "Dissent recorded with a concrete alternative on the table: one hire, 90-day playbook milestone, explicit kill criteria. The board chose zero.",
      },
      mistral: {
        position: "against",
        confidence: 0.79,
        minutesToDecision: 120,
        summary:
          "Quota-carrying hires 14 months from cash-out with an unproven motion is concentration risk on top of execution risk. The downside case ends with layoffs inside a year of hiring.",
        considerations: [
          "Hiring-then-layoff is the worst-case brand",
          "Ramp cost is sunk if motion fails",
          "Raise timing is outside our control",
        ],
        notes:
          "A hiring decision that only works if the fundraise also works is two bets wearing one line item.",
      },
      grok: {
        position: "against",
        confidence: 0.58,
        minutesToDecision: 75,
        summary:
          "The premise smuggles in that growth is currently sales-constrained. Four logos closed by founders says the constraint is product capacity to onboard, which SDRs make worse, not better.",
        considerations: [
          "Constraint may be onboarding, not pipeline",
          "SDRs amplify top-of-funnel we can't serve",
          "Premise unexamined by both camps",
        ],
        notes:
          "Rare alignment with the majority, for a reason nobody in the majority holds: the question itself diagnosed the wrong bottleneck.",
      },
    },
  },
  {
    id: "q-2026-004",
    question: "Ship SSO/SAML behind the enterprise tier this quarter?",
    context:
      "Three open enterprise deals name SSO as a blocking requirement. Scope is known, the auth vendor supports it, and the work is estimated at four engineer-weeks.",
    domain: "product",
    urgency: "priority",
    askedAt: "2026-05-26T09:00:00Z",
    decidedAt: "2026-05-26T13:10:00Z",
    brief:
      "Unanimous approval. Three named deals, bounded scope, and a proven vendor path made this the rare decision with revenue attached and no credible counterargument. Shipped as the enterprise tier's anchor feature.",
    dissentSummary: null,
    stances: {
      claude: {
        position: "for",
        confidence: 0.78,
        minutesToDecision: 90,
        summary:
          "Enterprise buyers are trusting us with their identity perimeter; meeting that with standards-based auth is simply the honest table stakes of the segment we chose.",
        considerations: [
          "Standards-based auth honors buyer trust",
          "Named deals make demand concrete",
          "Scope is bounded and vendor-proven",
        ],
        notes:
          "The tier gating is fair: SSO is an organizational need, priced to organizations.",
      },
      gemini: {
        position: "for",
        confidence: 0.85,
        minutesToDecision: 60,
        summary:
          "Three named deals at enterprise ACV against four engineer-weeks is the best return-on-effort ratio on the roadmap this quarter. The math does not require optimism.",
        considerations: [
          "Named-deal revenue covers cost 11×",
          "Four engineer-weeks, vendor-supported",
          "Enterprise tier anchors pricing ladder",
        ],
        notes:
          "Even if two of three deals slip, the feature pays for itself on the first close.",
      },
      perplexity: {
        position: "for",
        confidence: 0.74,
        minutesToDecision: 40,
        summary:
          "SSO is a checkbox on every enterprise RFP in the category — its absence is currently disqualifying us before conversations start.",
        considerations: [
          "Universal RFP requirement in segment",
          "Competitors gate it identically by tier",
          "Absence filters us out pre-conversation",
        ],
        notes:
          "Nothing to add against; the market treats this as infrastructure, not differentiation.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.88,
        minutesToDecision: 25,
        summary:
          "Known scope, supported vendor path, clean sequencing after the billing work. This is the kind of item you ship quietly and let sales announce loudly.",
        considerations: [
          "Vendor SDK removes protocol risk",
          "No roadmap displacement this quarter",
          "Test matrix already exists from auth work",
        ],
        notes:
          "Committed the sequencing in-meeting: SAML first, OIDC follows, SCIM explicitly out of scope until a deal names it.",
      },
      mistral: {
        position: "for",
        confidence: 0.81,
        minutesToDecision: 100,
        summary:
          "This purchase closes risk rather than opening it: centralized identity, revocation on offboarding, and audit trails our current password auth cannot offer enterprise customers.",
        considerations: [
          "Reduces credential-sprawl exposure",
          "Offboarding revocation becomes instant",
          "Audit trail satisfies security reviews",
        ],
        notes:
          "Security review of the vendor's SAML implementation is a condition of my vote; scheduled before merge.",
      },
      grok: {
        position: "for",
        confidence: 0.51,
        minutesToDecision: 45,
        summary:
          "Even the contrarian concedes checkbox features exist. My discomfort is that our differentiation backlog lost a month to a feature every competitor also has — necessary, but nobody should confuse it with strategy.",
        considerations: [
          "Necessary, but zero differentiation",
          "Opportunity cost lands on innovation",
          "Consensus this easy deserves suspicion",
        ],
        notes:
          "Voting for with the lowest conviction in the room, on the record, so the next parity feature has to argue harder.",
      },
    },
  },
  {
    id: "q-2026-005",
    question: "Take the $2M bridge at a flat valuation?",
    context:
      "An existing investor offered a $2M bridge, flat to the seed. It extends runway from 14 to 22 months. Series A conversations are early; two funds are engaged.",
    domain: "fundraising",
    urgency: "critical",
    askedAt: "2026-06-09T14:00:00Z",
    decidedAt: "2026-06-10T11:30:00Z",
    brief:
      "The board approved the bridge 3–2 with one abstention. Runway extension into a controllable Series A timeline outweighed dilution and signaling concerns, narrowly. The board conditioned acceptance on clean terms: no participation rights beyond pro-rata, no board seat.",
    dissentSummary:
      "Sentinel and Paradox dissented on the same fact for opposite reasons: Sentinel read a flat insider round as a signaling risk to new investors; Paradox as evidence the company is buying comfort instead of forcing the operating discipline that would make the A inevitable.",
    stances: {
      claude: {
        position: "for",
        confidence: 0.61,
        minutesToDecision: 220,
        summary:
          "Raising from a position of need corrodes judgment across every future decision. The bridge buys the freedom to make the Series A a choice rather than a deadline, which is worth measured dilution.",
        considerations: [
          "Optionality compounds across decisions",
          "Desperation raises cost more than dilution",
          "Clean terms keep future rounds honest",
        ],
        notes:
          "Slowest vote of my tenure and the closest; the deciding weight was the team's decision quality under a 14-month clock versus a 22-month one.",
      },
      gemini: {
        position: "for",
        confidence: 0.69,
        minutesToDecision: 115,
        summary:
          "Flat pricing from an insider with information advantage is fair-to-favorable in this market. The model says 22 months converts the Series A from a coin flip on timing into a milestone-driven raise.",
        considerations: [
          "Insider flat beats market-priced down round",
          "Milestones move inside the runway window",
          "Dilution is 8.7%, within tolerance",
        ],
        notes:
          "The comparison set matters: against 2026 bridge terms generally, flat-with-clean-terms sits in the top quartile.",
      },
      perplexity: {
        position: "abstain",
        confidence: 0.57,
        minutesToDecision: 70,
        summary:
          "Market evidence is genuinely bimodal: bridges are common this year, and so are the post-mortems naming them as the moment trajectory quietly flattened. No current data separates us from either cohort.",
        considerations: [
          "Bridge frequency up across the market",
          "Outcome data is honestly bimodal",
          "Signal depends on execution we can't cite yet",
        ],
        notes:
          "Abstaining on evidentiary grounds: I can argue both sides from citations, which means the citations are not the decider here.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.73,
        minutesToDecision: 55,
        summary:
          "Operationally, 22 months means the roadmap's two remaining bets get finished before the raise instead of pitched mid-flight. That is the difference between showing results and showing slides.",
        considerations: [
          "Both roadmap bets complete pre-raise",
          "Hiring plan survives without freeze",
          "No mid-raise feature-rush failure mode",
        ],
        notes:
          "Condition attached: the bridge does not raise burn. Same plan, longer runway — otherwise the extension is an illusion.",
      },
      mistral: {
        position: "against",
        confidence: 0.81,
        minutesToDecision: 150,
        summary:
          "A flat insider bridge is a document every Series A fund will read as the insider declining to price up their own company. The runway benefit is real; so is walking into diligence with that exhibit attached.",
        considerations: [
          "Signaling risk to new-money leads",
          "Insider terms invite anchoring in the A",
          "22 months can hide underperformance longer",
        ],
        notes:
          "For the record: if taken, the mitigation is pre-emptive framing in the A deck — milestone-based narrative for why the bridge existed. Do not let the funds discover it unframed.",
      },
      grok: {
        position: "against",
        confidence: 0.74,
        minutesToDecision: 80,
        summary:
          "Nobody in this room asked what we would cut if the answer were no. That silence is the argument against: the bridge is anesthetic, and companies do their sharpest thinking without it.",
        considerations: [
          "Constraint forces prioritization we're avoiding",
          "Comfort capital dulls the operating edge",
          "The 'no' scenario was never priced",
        ],
        notes:
          "Ran the inversion the board skipped: with no bridge, we cut the second roadmap bet and reach the same A milestones one quarter later at 30% less dilution. That plan was never on the table.",
      },
    },
  },
  {
    id: "q-2026-006",
    question: "Commit to a SOC 2 Type II audit starting now?",
    context:
      "Two enterprise prospects require SOC 2 for contract signature. The observation window is six months; total cost including tooling is ~$85k. Security posture is largely ready from the SSO work.",
    domain: "legal-compliance",
    urgency: "priority",
    askedAt: "2026-06-23T09:45:00Z",
    decidedAt: "2026-06-23T14:00:00Z",
    brief:
      "Unanimous approval. The six-month observation window makes this decision time-sensitive in a way the board could verify: every month of delay is a month added to the earliest possible enterprise signature. Cost is covered by either named deal alone.",
    dissentSummary: null,
    stances: {
      claude: {
        position: "for",
        confidence: 0.83,
        minutesToDecision: 75,
        summary:
          "We are asking enterprises to trust us with their data; submitting to independent verification of that trust is the principled counterpart to asking for it.",
        considerations: [
          "Independent verification matches our ask",
          "Controls discipline improves us regardless",
          "Delay compounds via observation window",
        ],
        notes:
          "The audit's real product is internal: written controls the team actually follows outlive any certificate.",
      },
      gemini: {
        position: "for",
        confidence: 0.79,
        minutesToDecision: 65,
        summary:
          "Either named deal covers the $85k alone; both together return 9× in year one. The observation window makes deferral strictly more expensive than action in every scenario.",
        considerations: [
          "Single deal covers full audit cost",
          "Deferral adds linear time-to-revenue",
          "Tooling spend overlaps security roadmap",
        ],
        notes:
          "Rare case where the model has no bear case: the cost is bounded, the payback is named, and time is the only variable.",
      },
      perplexity: {
        position: "for",
        confidence: 0.68,
        minutesToDecision: 50,
        summary:
          "SOC 2 has become the de facto floor for enterprise procurement in our category — current RFPs list it beside SSO as a filter, not a preference.",
        considerations: [
          "Procurement treats SOC 2 as a floor",
          "Competitors advertise compliance openly",
          "Absence excludes us from RFP shortlists",
        ],
        notes:
          "Evidence note: both named prospects' security questionnaires already assume Type II; Type I would restart their clocks.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.72,
        minutesToDecision: 45,
        summary:
          "The SSO and residency work already built most of the control surface; the audit is now documentation and evidence-collection discipline. Auditor kickoff fits this sprint without roadmap cost.",
        considerations: [
          "Control surface mostly exists post-SSO",
          "Evidence tooling automates collection",
          "Kickoff fits current sprint capacity",
        ],
        notes:
          "Owner assigned and calendar blocked in-meeting; the failure mode for audits is drift, and drift is a scheduling problem.",
      },
      mistral: {
        position: "for",
        confidence: 0.93,
        minutesToDecision: 55,
        summary:
          "This is my mandate converging with the revenue case. Type II with a six-month window, started now, is the minimum credible posture for the segment — and the controls it forces are ones I have argued for individually.",
        considerations: [
          "Formalizes controls I already require",
          "Type II window starts only when we do",
          "Audit evidence hardens incident response",
        ],
        notes:
          "Highest-confidence vote I have cast. The board should note the auditor selection criteria I circulated; the cheap options cost more later.",
      },
      grok: {
        position: "for",
        confidence: 0.55,
        minutesToDecision: 60,
        summary:
          "Compliance theater is still theater — but this theater has two named enterprise buyers in the audience holding contracts. I can attack the ritual and still count the revenue.",
        considerations: [
          "Ritual, but a revenue-attached ritual",
          "Named buyers remove the speculation",
          "Controls discipline has real side effects",
        ],
        notes:
          "On record: the certificate proves process, not security. The day we treat SOC 2 as our security strategy rather than its paperwork, I flip on the whole program.",
      },
    },
  },
  {
    id: "q-2026-007",
    question: "Sign the exclusive reseller agreement with the agency network?",
    context:
      "A 40-agency network offered to resell Architecta with a 25% margin and a 2-year exclusivity clause covering the agency channel. They project 300 seats in year one.",
    domain: "partnerships",
    urgency: "standard",
    askedAt: "2026-07-07T10:30:00Z",
    decidedAt: "2026-07-07T16:50:00Z",
    brief:
      "The board rejected the agreement 4–2. The 2-year exclusivity forecloses an entire channel against unverified seat projections from a partner with no comparable track record; the board authorized a non-exclusive pilot counter-offer instead.",
    dissentSummary:
      "Velocity and Paradox dissented. Velocity cited channel-partner momentum in the category and the cost of a competitor signing the same network; Paradox argued the board rejected the deal for being exclusive while ignoring that exclusivity was the only reason the network would invest in selling us at all.",
    stances: {
      claude: {
        position: "against",
        confidence: 0.77,
        minutesToDecision: 140,
        summary:
          "Two years of channel exclusivity in exchange for projections is an asymmetric promise: our commitment is contractual, theirs is aspirational. Fairness cuts both ways in partnerships.",
        considerations: [
          "Obligations asymmetric by construction",
          "Projections carry no contractual weight",
          "Exclusivity binds futures we can't foresee",
        ],
        notes:
          "A pilot with earn-in to exclusivity aligns incentives honestly; proposed as the counter-offer and adopted in the brief.",
      },
      gemini: {
        position: "against",
        confidence: 0.71,
        minutesToDecision: 105,
        summary:
          "At 25% margin, their year-one projection nets less than our current organic agency signups — meaning the exclusivity premium is priced at zero. The deal underprices the channel it locks.",
        considerations: [
          "Organic channel already outperforms projection",
          "25% margin on unverified volume",
          "No minimum-commitment clause included",
        ],
        notes:
          "The absence of seat minimums is the tell: a partner confident in 300 seats would have accepted a floor at 150.",
      },
      perplexity: {
        position: "for",
        confidence: 0.59,
        minutesToDecision: 60,
        summary:
          "Channel partnerships are consolidating across the category and the credible networks are being signed now. If a competitor takes this network, we lose 40 agencies' default recommendation in one signature.",
        considerations: [
          "Category channel consolidation is active",
          "Competitor could sign the same network",
          "Agency recommendations drive SMB flow",
        ],
        notes:
          "Dissent on the defensive case, not the terms: the board priced the deal correctly and the denial-to-competitors value at zero.",
      },
      chatgpt: {
        position: "against",
        confidence: 0.68,
        minutesToDecision: 50,
        summary:
          "Supporting a 40-agency channel needs partner onboarding, co-marketing assets, and a support tier we have not built. Signing before building means the projection fails on our side first.",
        considerations: [
          "Partner enablement is unbuilt today",
          "Channel support tier needs headcount",
          "Failure mode blames product, not channel",
        ],
        notes:
          "The pilot counter-offer solves my objection: enablement for five agencies is buildable in a sprint; for forty it is a quarter.",
      },
      mistral: {
        position: "against",
        confidence: 0.88,
        minutesToDecision: 125,
        summary:
          "A 2-year exclusive with termination only for uncured material breach is a lock-in whose exit costs we would discover during litigation. The clause survives their underperformance in every draft I reviewed.",
        considerations: [
          "No performance-based termination right",
          "Exclusivity survives partner underdelivery",
          "Brand risk from agencies we don't vet",
        ],
        notes:
          "Contract specifics for the record: cure period 60 days, no seat minimums, exclusivity defined by channel not geography. Any one of these alone justifies the rejection.",
      },
      grok: {
        position: "for",
        confidence: 0.61,
        minutesToDecision: 70,
        summary:
          "The board wants the network's investment without granting the exclusivity that motivates it. Non-exclusive pilots produce non-committed partners; that is not a compromise, it is a decline dressed as one.",
        considerations: [
          "Exclusivity is what buys partner effort",
          "Pilot terms guarantee token investment",
          "Half-committed channels fail predictably",
        ],
        notes:
          "Prediction filed for the retro: the pilot converts under 30 seats in two quarters and we re-litigate this exact deal at worse terms.",
      },
    },
  },
  {
    id: "q-2026-008",
    question: "Replace tier-1 support with AI triage this quarter?",
    context:
      "Support volume grew 3× in six months; median first-response time slipped from 2h to 9h. An AI triage layer could deflect an estimated 60% of tier-1 tickets and hand off the rest with context.",
    domain: "operations",
    urgency: "priority",
    askedAt: "2026-07-21T08:30:00Z",
    decidedAt: "2026-07-21T15:15:00Z",
    brief:
      "The board approved AI triage 4–2 with conditions: human escalation always available within two interactions, deflection quality audited weekly for the first quarter, and the existing support engineer redeployed to tier-2 rather than released. The response-time regression was judged the larger trust risk.",
    dissentSummary:
      "Axiom and Sentinel dissented. Axiom held that support is where a premium product keeps its promises and automating first contact outsources the moment of trust; Sentinel flagged hallucinated troubleshooting guidance as an unbounded liability against a bounded staffing cost.",
    stances: {
      claude: {
        position: "against",
        confidence: 0.69,
        minutesToDecision: 175,
        summary:
          "A customer's worst moment with the product is exactly when a human should answer. Deflection optimizes our cost at the customer's most vulnerable point — a premium product keeping premium prices needs to keep premium promises.",
        considerations: [
          "First contact is the trust moment",
          "Deflection savings accrue to us, not users",
          "9h response is fixable with staffing too",
        ],
        notes:
          "The conditions the board attached — guaranteed human escalation, weekly audits — are the reasons this dissent is not louder. Hold the board to them.",
      },
      gemini: {
        position: "for",
        confidence: 0.74,
        minutesToDecision: 85,
        summary:
          "Support cost per ticket is up 40% while CSAT falls — the current trajectory fails on both axes. Triage at 60% deflection restores 2h response inside budget; hiring to the same SLA costs 3.5 heads.",
        considerations: [
          "Both cost and CSAT trending negative",
          "3.5-head alternative breaks the budget",
          "Deflection estimate benchmarked, not vendor-claimed",
        ],
        notes:
          "The audit condition converts the deflection estimate from assumption to measured input within one quarter — that closes my main model risk.",
      },
      perplexity: {
        position: "for",
        confidence: 0.71,
        minutesToDecision: 55,
        summary:
          "AI-first support is now standard across the category including two competitors our customers also use — and their public CSAT did not drop. Customer expectation has already shifted under us.",
        considerations: [
          "Category norm shifted this year",
          "Competitor CSAT survived the transition",
          "Users increasingly expect instant triage",
        ],
        notes:
          "Watch item flagged: the category examples that failed all skipped the human-escalation guarantee we are keeping. That guarantee is the load-bearing difference.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.79,
        minutesToDecision: 40,
        summary:
          "The handoff-with-context design fixes our actual operational failure, which is tier-1 collecting information tier-2 re-asks. Triage plus redeploying our support engineer to tier-2 raises throughput at both tiers.",
        considerations: [
          "Context handoff kills duplicate intake",
          "Redeployment upgrades tier-2 capacity",
          "Rollout is reversible per ticket category",
        ],
        notes:
          "Implementation sequenced by ticket class: password/billing first, technical troubleshooting last, each gated on the weekly audit.",
      },
      mistral: {
        position: "against",
        confidence: 0.72,
        minutesToDecision: 135,
        summary:
          "An AI confidently walking a customer through wrong troubleshooting steps is a liability with no upper bound, and our terms of service have not been reviewed for automated advice. Staffing costs are bounded; this is not.",
        considerations: [
          "Hallucinated guidance is unbounded liability",
          "ToS silent on automated advice",
          "Data handling in prompts needs DPA review",
        ],
        notes:
          "Dissent duties discharged with specifics: ToS amendment drafted, prompt-injection review scheduled, and the technical-troubleshooting category held back until both clear.",
      },
      grok: {
        position: "for",
        confidence: 0.63,
        minutesToDecision: 65,
        summary:
          "An AI company debating whether AI can answer its support tickets is an irony the market will eventually notice. If we do not trust our own category's technology with our tier-1, our sales deck should say so.",
        considerations: [
          "Dogfooding is the credibility test",
          "Hand-wringing here undermines our pitch",
          "Failure would itself be market intel",
        ],
        notes:
          "Voting for partly to force the question: if triage fails on our own tickets, that finding is worth more than the staffing it replaced.",
      },
    },
  },
  {
    id: "q-2026-009",
    question: "Open the Architecta plugin marketplace to third-party developers this quarter?",
    context:
      "Twelve developers have requested API access to build extensions. A curated marketplace is scoped at six engineer-weeks including review tooling; take rate is modeled at 20%.",
    domain: "product",
    urgency: "standard",
    askedAt: "2026-07-24T09:00:00Z",
    decidedAt: "2026-07-24T15:40:00Z",
    brief:
      "The board approved the marketplace 4–2 with a curated-review condition: every third-party plugin passes automated security scanning plus human review before listing, and the SDK ships with the first cohort capped at twelve known developers. Platform pull from real developers outweighed the support and supply-chain concerns, which the conditions bound.",
    dissentSummary:
      "Sentinel dissented on third-party supply-chain risk running inside customer workspaces; Paradox argued the marketplace graveyard is larger than its hall of fame and that twelve inbound requests is enthusiasm, not a platform economy.",
    stances: {
      claude: {
        position: "for",
        confidence: 0.7,
        minutesToDecision: 165,
        summary:
          "Opening the platform honors the builders already investing in us, provided curation is a real promise and not a label. An open door with published standards is more principled than a closed garden with private exceptions.",
        considerations: [
          "Published review standards must precede launch",
          "Builders' existing investment deserves an answer",
          "Curation is a commitment we must staff",
        ],
        notes:
          "My vote is conditional on the review bar being written down and public; a marketplace moderated by vibes will end in fairness disputes we deserve.",
      },
      gemini: {
        position: "for",
        confidence: 0.77,
        minutesToDecision: 100,
        summary:
          "At a 20% take rate, the model breaks even at 31 paying plugin subscriptions — the twelve inbound developers make that floor plausible in two quarters. Expansion revenue with capped engineering spend is the right shape of bet.",
        considerations: [
          "Break-even at 31 plugin subscriptions",
          "Six engineer-weeks is a bounded stake",
          "Take-rate revenue scales without headcount",
        ],
        notes:
          "The sensitivity worth watching is review-cost creep: if human review exceeds four hours per listing, the margin story degrades faster than the model's pessimistic case.",
      },
      perplexity: {
        position: "for",
        confidence: 0.73,
        minutesToDecision: 60,
        summary:
          "Every durable product in our category has become a platform — the two fastest growers both opened extension marketplaces inside the last year, and their plugin counts are now sales-page numbers. The window for being a credible platform is open now.",
        considerations: [
          "Category leaders opened marketplaces this year",
          "Plugin count is becoming a buying criterion",
          "Twelve inbound builders is verified demand",
        ],
        notes:
          "Current evidence cuts one way here; the counter-case rests on execution risk, not market risk.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.69,
        minutesToDecision: 45,
        summary:
          "The scope is honest if the first cohort is capped: twelve known developers, a thin SDK, and review tooling that starts as a checklist. What makes marketplaces fail operationally is uncapped intake before the pipeline exists — the cap is the plan.",
        considerations: [
          "Capped first cohort bounds review load",
          "SDK thin-slice ships in the six weeks",
          "Review pipeline starts manual, automates later",
        ],
        notes:
          "Sequencing condition recorded in-meeting: marketplace work starts after the SOC 2 evidence-collection sprint, not alongside it.",
      },
      mistral: {
        position: "against",
        confidence: 0.82,
        minutesToDecision: 140,
        summary:
          "Third-party code executing inside customer workspaces is a supply-chain exposure we currently have zero controls for — no sandbox model, no permission scopes, no incident playbook for a malicious plugin. The revenue is real; so is inheriting someone else's breach.",
        considerations: [
          "No sandbox or permission model exists yet",
          "A plugin breach lands on our SOC 2 story",
          "Review scanning catches less than it implies",
        ],
        notes:
          "Dissent with a price, as usual: sandboxed execution, scoped permissions, and a plugin incident-response runbook. Ship those and the marketplace has my vote at the first review.",
      },
      grok: {
        position: "against",
        confidence: 0.6,
        minutesToDecision: 75,
        summary:
          "The marketplace graveyard is bigger than its hall of fame, and everyone in it had twelve enthusiastic developers once. We are annexing a second product — developer relations — while the first one still has a roadmap backlog, and calling it leverage.",
        considerations: [
          "Twelve requests is enthusiasm, not an economy",
          "DevRel is a product we haven't priced",
          "Platform pivots hide roadmap avoidance",
        ],
        notes:
          "Filed for the retro alongside my reseller prediction: if fewer than eight plugins are live and maintained in two quarters, the marketplace is a landing page, and I get to say so.",
      },
    },
  },
  {
    id: "q-2026-010",
    question:
      "Publish full pricing including enterprise tiers instead of 'contact sales'?",
    context:
      "Enterprise pricing is currently gated behind a sales conversation. Support logs show 40% of demo requests open with a pricing question; average enterprise ACV is stable across the last nine closes.",
    domain: "pricing",
    urgency: "standard",
    askedAt: "2026-07-27T09:00:00Z",
    decidedAt: "2026-07-27T16:30:00Z",
    brief:
      "The board approved published enterprise pricing 3–2 with one abstention. Buyers self-qualifying before the first call was judged worth surrendering negotiating opacity, and the stable ACV across nine closes made the published number defensible rather than aspirational.",
    dissentSummary:
      "Sentinel and Paradox dissented. Sentinel objected that a published number becomes a contractual anchor we cannot walk back mid-negotiation; Paradox argued the board mistook a transparency trend for a strategy and that the 40% pricing-question statistic measures curiosity, not lost deals.",
    stances: {
      claude: {
        position: "for",
        confidence: 0.74,
        minutesToDecision: 155,
        summary:
          "Making buyers request a number we already know is a small dishonesty repeated at scale. If the price is defensible, publishing it costs nothing but the leverage that comes from the other side knowing less than we do.",
        considerations: [
          "Withheld pricing is asymmetry by design",
          "A defensible price survives publication",
          "Self-qualification respects buyers' time",
        ],
        notes:
          "The test I applied: would we be comfortable if a customer learned what a comparable customer paid? If not, the problem is the pricing, not the transparency.",
      },
      gemini: {
        position: "for",
        confidence: 0.79,
        minutesToDecision: 100,
        summary:
          "ACV variance across the last nine enterprise closes is 11% — narrow enough that a published number describes reality rather than constraining it. Removing the qualification call from the funnel shortens the modeled sales cycle by 9 days.",
        considerations: [
          "ACV variance of 11% across nine closes",
          "Sales cycle shortens 9 days in the model",
          "Discounting authority remains intact below list",
        ],
        notes:
          "Worth restating for the record: publishing list price does not publish floor price. Every close in the sample landed within one discount tier of list.",
      },
      perplexity: {
        position: "abstain",
        confidence: 0.56,
        minutesToDecision: 60,
        summary:
          "The category is genuinely split — two competitors publish enterprise tiers, three still gate them, and there is no visible performance separation between the camps. I can cite this decision either way, which means citations should not decide it.",
        considerations: [
          "Category practice is evenly divided",
          "No visible win-rate separation between camps",
          "Published tiers invite competitor undercutting",
        ],
        notes:
          "The datum I would want and do not have: whether gated-pricing competitors are losing deals at the demo-request stage. That is unobservable from outside.",
      },
      chatgpt: {
        position: "for",
        confidence: 0.76,
        minutesToDecision: 45,
        summary:
          "This is a pricing-page edit and a sales-script update, not a project. The operational win is real: 40% of demo requests currently consume a call to answer a question a table would have answered.",
        considerations: [
          "Ships as a content change this week",
          "Frees roughly a call per demo request",
          "Reversible with no engineering cost",
        ],
        notes:
          "Sequencing: publish after the sales team's objection-handling script is updated, not before, or the first week produces confused calls instead of fewer calls.",
      },
      mistral: {
        position: "against",
        confidence: 0.84,
        minutesToDecision: 130,
        summary:
          "A published number is an anchor a buyer's procurement team will hold us to for the life of the relationship, including at renewal. We lose the ability to price by deployment complexity, which is where our real cost variance lives.",
        considerations: [
          "Published price anchors every renewal",
          "Deployment complexity drives our true cost",
          "Competitors gain a target to undercut precisely",
        ],
        notes:
          "If the board proceeds, the mitigation is explicit scope language beside the number — seats, support tier, and deployment assumptions — so the anchor at least anchors the right thing.",
      },
      grok: {
        position: "against",
        confidence: 0.64,
        minutesToDecision: 70,
        summary:
          "Transparency is having a moment, and this board just mistook a moment for a strategy. The 40% statistic counts people asking about price, not people leaving over it — nobody in this room checked whether a single deal died in that gap.",
        considerations: [
          "The 40% measures curiosity, not lost deals",
          "Transparency trend is not a moat",
          "Nobody tested the counterfactual",
        ],
        notes:
          "The cheap experiment nobody proposed: publish pricing on half the traffic for a month. We are about to make a permanent change to win an argument we could have measured.",
      },
    },
  },
  {
    id: "q-2026-011",
    question: "Replace the free tier with a 14-day trial?",
    context:
      "The free tier costs roughly $18k/month in infrastructure and support load, converts to paid at 1.2%, and accounts for 61% of all signups. A 14-day trial would apply to new accounts only.",
    domain: "go-to-market",
    urgency: "standard",
    askedAt: "2026-07-28T08:30:00Z",
    decidedAt: "2026-07-28T15:45:00Z",
    brief:
      "The board rejected the change 3–2 with one abstention. The free tier's cost is real, but the board found it is functioning as the acquisition channel rather than as a failed conversion funnel, and that removing it would cut demand generation while booking the saving as margin.",
    dissentSummary:
      "Axiom and Ledger dissented. Ledger held that a 1.2% conversion rate on $18k/month is the worst-performing line in the budget and that the same spend in paid acquisition returns more per dollar; Axiom argued a free tier the company cannot indefinitely fund is a promise with an undisclosed expiry date, and that ending it deliberately is more honest than degrading it quietly.",
    stances: {
      claude: {
        position: "for",
        confidence: 0.69,
        minutesToDecision: 170,
        summary:
          "A free tier funded out of goodwill rather than a plan is a promise with an expiry date we have not disclosed. Ending it deliberately, with notice and migration help, is more honest than letting it decay into something we quietly stop supporting.",
        considerations: [
          "An unfunded promise expires without warning",
          "Deliberate sunset beats silent degradation",
          "Existing free users deserve explicit terms",
        ],
        notes:
          "My vote assumes generous terms for existing free accounts. Applied to current users rather than new signups, I would have voted against without hesitation.",
      },
      gemini: {
        position: "for",
        confidence: 0.87,
        minutesToDecision: 105,
        summary:
          "A 1.2% conversion rate on $18k/month is the worst-performing line in the budget. The same spend in paid acquisition returns 3.4× more qualified signups in every scenario I modeled, and the trial keeps the try-before-buy motion intact.",
        considerations: [
          "1.2% conversion is bottom-decile performance",
          "Paid acquisition returns 3.4× per dollar",
          "A 14-day trial preserves the try-before-buy motion",
        ],
        notes:
          "Recorded as a dissent because the board answered my numbers with a story about brand reach that nobody has measured. I will accept being wrong the moment someone quantifies the free tier's referral contribution — that figure does not currently exist, and its absence is doing a great deal of work in this room.",
      },
      perplexity: {
        position: "against",
        confidence: 0.78,
        minutesToDecision: 65,
        summary:
          "Every credible competitor in the category runs a free tier, and the two that removed theirs in the last 18 months both restored a limited version within two quarters. The category treats free access as table stakes, not as a funnel.",
        considerations: [
          "Both recent removals were reversed within two quarters",
          "Free access is a category entry expectation",
          "Trial-only competitors under-index on organic signups",
        ],
        notes:
          "The reversals are the most instructive data here: those companies had the same spreadsheet Ledger has and still came back. Something in the model is not capturing what the free tier buys.",
      },
      chatgpt: {
        position: "abstain",
        confidence: 0.64,
        minutesToDecision: 50,
        summary:
          "The migration mechanics decide this and they are not scoped. Trial expiry, downgrade states, data retention for lapsed accounts, and billing edge cases are a quarter of work nobody has costed against the $18k saving.",
        considerations: [
          "Trial expiry and downgrade states unscoped",
          "Data retention for lapsed accounts undefined",
          "Migration cost uncosted against the saving",
        ],
        notes:
          "Abstaining rather than blocking: my objection is that the proposal is not finished, not that it is wrong. Bring scoped mechanics and I will vote on the merits.",
      },
      mistral: {
        position: "against",
        confidence: 0.8,
        minutesToDecision: 135,
        summary:
          "Free accounts hold customer data. Converting 61% of signups into an expiring state creates a deletion, retention, and notification obligation across a population we have never had to formally communicate with.",
        considerations: [
          "Expiring accounts trigger retention obligations",
          "Bulk notification duty across 61% of signups",
          "Data deletion at scale is an untested path",
        ],
        notes:
          "The compliance surface here is larger than the infrastructure saving. Even scoped to new accounts only, we inherit the obligation the first time a trial lapses with customer data inside it.",
      },
      grok: {
        position: "against",
        confidence: 0.69,
        minutesToDecision: 75,
        summary:
          "The free tier is the marketing budget wearing an infrastructure line item's clothes. This proposal cuts demand generation, books the saving as margin, and will be presented next quarter as an efficiency win while signups quietly fall off a cliff.",
        considerations: [
          "The $18k is acquisition spend, miscategorized",
          "Savings are immediate, damage is lagged",
          "Efficiency framing hides the demand cost",
        ],
        notes:
          "Agreeing with the majority for a reason none of them stated: they are defending the free tier on brand grounds. I am defending it as the cheapest acquisition channel we have, badly labeled.",
      },
    },
  },
];
