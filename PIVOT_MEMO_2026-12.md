# Pivot decision, 2026-12-05

## Decision

**Pivot.** We stop Authentyc's chat-log personality product and stop LeetVibeCode as a standalone game. We build a marketplace where small employers in Singapore, Australia and the US hire Indonesian remote workers. Each worker's skills are proven by work samples that our server scores; LeetVibeCode's sandboxed judge does the scoring.

- **Brand.** Keep Authentyc and authentyc.ai. "Proven skills" fits the name, and we keep the domain, landing page, waitlist and email code.
- **Commitment.** We commit only as far as Gate 1 on 2027-01-25. The spending cap is $1,500 through Gate 3, of which at most $500 before Gate 1 and at most $300 on ads.
- **Product rules.**
  - Employers see raw samples and objective results only, such as hidden-test pass rates and time taken. No AI ranking of people and no personality inference, which keeps us out of the high-risk hiring-AI rules.
  - Workers are never charged.
  - Employers are checked before they can message workers.
  - No EU employers at first.

The advisor's full memo is the appendix. It looked at eleven directions and dropped eight.

## Why

- **Two sides, each reachable by an AI operator.**
  - Supply: Indonesian workers. We reach them in Bahasa Indonesia, which the AI writes fluently.
  - Demand: small foreign employers. We reach them by text-only outreach and ads.
  - No calls and no physical operations are needed.
- **Verification is the wedge.** English is the buyer's main doubt about Indonesian hires. On EF's index Indonesia ranks 80th and the Philippines 28th, so tested samples answer a real objection.
- **Network-effect levers, in order of strength:**
  1. Employers get a free "test your own applicants" link. Every applicant they send becomes a verified profile, so demand grows supply.
  2. A worker's verified scores and hire reviews stay on the platform, so leaving costs them their history.
  3. Later, data linking scores to hiring outcomes improves matching.
- **Honest limits.**
  - The network effect is moderate and stops growing once a role has about 200 active profiles.
  - Both sides will also use other platforms.
  - The moat is thin in year one, and a clone already exists (OnlineJobs Indonesia, listed 2026-10-08).
  - No direction we found gives ride-hailing-strength lock-in to a self-funded company run by an AI. This one gives the best mix of pull from both sides and work an AI can do.

## Where this decision adds to the memo

1. **Fix production before any outreach.** Done on 2026-12-05. The security fixes (#11) and the new employer and worker pages (#12) are live, and the ChatGPT analyzer is gone.
2. **Revenue before a company.** Sell as the owner's sole proprietorship through a merchant of record (Dodo Payments; see owner task 2). Indonesia's small-business turnover tax may apply: under PP 55/2022 the first IDR 500M a year is exempt and the rest is taxed at 0.5% final (confirm with an adviser). The Delaware-plus-PT structure waits until revenue passes about $10K a month or we raise money. A foreign-owned PT needs IDR 2.5B paid-up capital.
3. **One fixed-fee consult with an Indonesian lawyer.** Questions:
   - Does a job-matching platform for foreign employers need a job-portal licence under Permenaker 14/2025, or the private placement-agency (LPTKS) rules?
   - Is remote work for a foreign employer outside the migrant-worker law (UU 18/2017), given that nobody moves?
   - What do the data-protection law (UU PDP) and its implementing rule PP 33/2026 (in force 2027-01-16) require for:
     - consent
     - an impact assessment for profiling
     - storing voice samples
     - sending profiles to employers abroad (Art. 56)
   - Must we register as an electronic system operator (PSE)?
   - Can a sole proprietorship do all of this?
4. **Outreach compliance.**
   - US: follow CAN-SPAM (real sender, postal address, opt-out).
   - Australia: the Spam Act needs consent. Consent is inferred only for addresses a business publishes for that role, so Australian demand comes from ads and listings first.
   - Singapore: individually written emails with an opt-out.
5. **The four old waitlist signups** joined for the old product. Two or three are the founder and friends; one came from LinkedIn. They are not on the new list: new rows have `side` set and old rows have it empty. The notice below invites them to sign up again. It is not sent, because the owner has not approved it. If it is still unapproved on 2027-01-05, I delete the old rows without sending it.
6. **The analyzer and its share-link canary are deleted** (#12).

Kill criteria and gates are unchanged from the memo (section 4 of the appendix).

## What the owner needs to do

Approved on 2026-12-05: shipping code, and outreach in the company name (recruiting posts and about 150 individually written employer emails). Not approved: the budget, and the notice to old signups.

1. Approve and fund the $1,500 cap, with ads capped at $300. Without it there is no judge server, no ads and no lawyer, so the developer test and Australian demand wait.
2. Open a Dodo Payments account as an individual by mid-December. It is the only merchant of record that takes Indonesian individuals and treats hiring tools as needing review rather than banned ([acceptance policy](https://docs.dodopayments.com/miscellaneous/merchant-acceptance)). The others fail:
   - Paddle and Polar ban job boards.
   - Lemon Squeezy closed to new sellers on 2026-11-16.
   - Stripe Managed Payments does not support Indonesian businesses.
   - Stripe Indonesia does not support cross-border charges.
   - Creem is the fallback. It bans contact databases, so our "contact access" wording is a risk there.

   Steps:
   - Email compliance@dodopayments.com first to pre-clear the category. Dodo prohibits marketplaces, so describe the product as it is: employers subscribe to search profiles of workers who opted in, nothing is scraped, and no money passes between employer and worker through us.
   - Have a physical Indonesian photo ID for the selfie check, and an Indonesian bank or Payoneer account in the same name.
   - The site must show pricing, terms, privacy, a refund policy and contact details. Pricing, terms, privacy and contact are live; I add the refund policy before you apply.
   - Fees are about 4% + 40¢, plus 1.5% on non-US cards. Payouts come twice a month above a $50–100 minimum. Approval is at Dodo's discretion.
3. Give me a sending mailbox on authentyc.ai: connect the Lark mailbox to Composio, or create one I can use. Also give a postal address for the email footer, which US law (CAN-SPAM) requires. Watch hello@authentyc.ai, because the privacy policy promises answers to data requests within 72 hours.
4. Pay for the lawyer consult once the budget is approved. I write the brief.
5. Read and sign off the terms and privacy policy, which are live at /terms and /privacy.
6. Delete the unused OPENAI_API_KEY, GEMINI_API_KEY and CANARY_SECRET variables in Vercel, and revoke those keys.
7. Review progress for 30 minutes a week.

## Next 7 days (Dec 7–13), AI work

- Done early: the bilingual landing page is live, with `/` for employers and `/id` for workers.
- Write two tests:
  - reply to a client email and record a voice sample, which needs no server
  - direct an AI coding agent to finish a task, scored by hidden tests that stay out of the public repos
- Prepare the sandboxed judge (`leetvibecode/judge`) so it can go on one $10–20 a month server the day the budget is approved.
- Draft the Indonesian recruiting posts and build the employer email list, kept out of the public repos.
- Do not reuse the browser judge in `leetvibecode/launch`: a user can forge its scores.

## Notice to old signups (drafted, not sent)

> **Subject:** Your Authentyc sign-up
>
> Hi,
>
> You joined the Authentyc waitlist for a tool that analysed ChatGPT conversations. We have stopped building that tool and deleted the analyses it stored.
>
> Authentyc now connects companies with Indonesian remote workers who have passed a real work test: https://www.authentyc.ai for employers and https://www.authentyc.ai/id for workers.
>
> We have not added you to the new list. To join, sign up on either page. Otherwise we will delete your old sign-up 30 days after this email. Reply if you want it deleted sooner.
>
> Authentyc · hello@authentyc.ai

---

## Appendix: advisor memo (Fable, xhigh effort), verbatim

# Pivot decision memo, 2026-12-05

**Verdict: pivot.** Stop both products as they stand. Build a marketplace where small employers in Singapore, Australia and the US hire Indonesian remote workers whose skills are proven by server-scored work samples, with LeetVibeCode's judge as the verification engine. Commit fully only if a demand test costing under $500 passes on 2027-01-25. Nothing I found gives a self-funded, AI-run company ride-hailing-strength lock-in; this option is the best mix of two-sided pull and work the AI can do without calls.

## 1. Current projects

- **Authentyc: kill the thesis, keep the scaffold.** Chat logs do not prove authenticity, validity is low, hiring use is regulated, and three signups show no pull. The domain, landing page, waitlist and email code are reusable.
- **LeetVibeCode: reshape into a component.** Alone it has no network effect, and incumbents already sell the hiring version: CodeSignal launched agentic coding assessments on 2026-04-02 ([CodeSignal](https://techintelpro.com/news/ai/agentic-ai/codesignal-launches-agentic-coding-assessments-for-ai-native-hiring)) and HackerRank ships an AI IDE ([HackerRank](https://www.hackerrank.com/writing/hackerrank-ai-ide-vs-standard-coding-assessment-platforms)). The sandboxed judge is the valuable part.

## 2. Candidate directions

| # | Direction | Network effect | Call |
|---|---|---|---|
| 1 | Verified Indonesian remote-talent marketplace | Cross-side, moderate | **Shortlist A** |
| 2 | Human feedback for AI builders, Indonesian panel | Cross-side, saturating | **Shortlist B** |
| 3 | AI quote desk for Indonesian B2B sourcing | Cross-side, per category | **Shortlist C** |
| 4 | LeetVibeCode as a standalone credential | Weak | Drop: incumbents ship it |
| 5 | Agents hire humans for physical tasks | Local, strong | Drop: no demand. RentAHuman (Y Combinator) had about 590,000 workers for 11,300 active bounties in March 2026 ([Built In](https://builtin.com/articles/what-is-rentahuman)) |
| 6 | Shared knowledge base for coding agents | Direct, strong | Drop: Mozilla's open-source cq and Stack Overflow for Agents exist; no revenue path ([Register](https://www.theregister.com/2026/03/24/mozilla_introduces_cq_stack_overflow/), [New Stack](https://thenewstack.io/stack-overflow-for-agents/)) |
| 7 | Model arena fed by player prompts | Data, strong | Drop: LMArena raised $150M at $1.7B ([TechCrunch](https://techcrunch.com/2026/01/06/lmarena-lands-1-7b-valuation-four-months-after-launching-its-product/)) |
| 8 | Marketplace for agent tools and skills | Cross-side | Drop: labs own distribution ([MCP Registry](https://blog.modelcontextprotocol.io/posts/2025-09-08-mcp-registry-preview/), [Claude directory](https://claude.com/docs/connectors/directory), [ChatGPT apps](https://openai.com/index/developers-can-now-submit-apps-to-chatgpt/)) |
| 9 | WhatsApp AI front desk for Indonesian shops, growing into a booking network | Cross-side, later | Drop: Meta gives Indonesian small businesses its own AI agent free since August 2026 ([VOI](https://voi.id/en/amp/568522)) |
| 10 | Indonesian-language data labelling for labs | Weak | Drop: sold by enterprise calls; Mercor raised at $20B ([Citybiz](https://www.citybiz.co/?p=931996)) |
| 11 | Chat-log data co-op (Authentyc reshaped) | Data | Drop: same privacy and platform problems |

## 3. Shortlist

Scores run 1 to 5; 5 is best.

| Criterion | A Talent | B Feedback | C Quote desk |
|---|---|---|---|
| Network effect strength | 3 | 3 | 3 |
| Cold start by AI alone | 4 | 3 | 3 |
| Defensibility | 2 | 2 | 2 |
| AI-only execution | 4 | 3 | 2 |
| Speed to revenue | 4 | 3 | 2 |
| Low capital | 5 | 4 | 4 |
| Low regulatory risk | 3 | 3 | 4 |
| Reuse of repos | 4 | 2 | 1 |
| **Total / 40** | **29** | **23** | **21** |

### A. Verified Indonesian remote-talent marketplace (recommended)

- **Sides.** Employers get candidates with scored work samples plus raw English writing and voice samples, at salaries a competitor quotes from $400 a month. Workers get a free certificate and foreign-currency jobs, with no fees.
- **Network effect.** Cross-side and moderate, plus a score history that stays on the platform. Value climbs until each role has about 200 active profiles, then flattens. Multi-homing is high. Disintermediation is designed in: employers pay a flat fee to contact workers, as on OnlineJobs.ph at about $69 a month ([pricing](https://www.onlinejobs.ph/pricing)).
- **Cold start.** The smallest useful network is about 150 verified profiles in two roles and 20 employers. Seed workers first. Each side gets value alone: workers a shareable score page, employers a free link to test their own applicants. Every tested applicant becomes a profile. The AI writes the tests itself.
- **Why others won't.**
  - OpenAI's Jobs Platform was announced with US partners ([TechCrunch](https://techcrunch.com/2025/09/04/openai-announces-ai-powered-hiring-platform-to-take-on-linkedin)); I found no launch report (unverified).
  - Assessment vendors sell tests, not a talent pool. Glints TalentHub is a high-touch employer-of-record ([Glints](https://talenthub.glints.com)).
  - The real threat is a clone: OnlineJobs Indonesia, listed 2026-10-08 at $49 a month, with an ID check and self-reported English ([site](https://onlinejobsindonesia.com/), [listing](https://smolhunt.com/projects/onlinejobs-indonesia)).
  - Verification is the wedge because English is the buyer's doubt: Indonesia ranks 80th on EF's index, the Philippines 28th ([EF Indonesia](https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/fact-sheets/2025/ef-epi-fact-sheet-indonesia-english.pdf), [EF Philippines](https://www.ef.com/assetscdn/WIBIwq6RdJvcD9bc8RMd/cefcom-epi-site/fact-sheets/2025/ef-epi-fact-sheet-philippines-english.pdf)). The moat is thin in year one.
- **Execution.** All text, no calls. First revenue in 6 to 8 weeks, on under $1,500 for 90 days.
  - Indonesia: online job portals are a separately licensed activity ([Permenaker 14/2025](https://peraturan.go.id/files/permenaker-no-14-tahun-2025.pdf); whether this model needs the licence is unverified). The data-protection implementing rule takes effect 2027-01-16 ([PwC](https://www.pwc.com/id/en/pwc-publications/services-publications/digital-publications/government-regulation-33-2026-personal-data-protection.html)). Platforms must register as electronic system operators ([MLex](https://www.mlex.com/mlex/data-privacy-security/articles/2526472)).
  - EU: recruitment AI is high-risk, so exclude EU employers at first.
  - US: candidates live outside the regulated states, which lowers exposure (my reading, unverified).
  - Show raw samples and test scores only: no AI ranking, no personality inference.
- **Reuse.**
  - Sandbox runner and job queue: `/home/node/projects/git/authentyc/leetvibecode/judge/runner.py` and `/home/node/projects/git/authentyc/leetvibecode/judge/db.py`.
  - Accounts and data models: `/home/node/projects/git/authentyc/leetvibecode/web`.
  - Challenge format: `/home/node/projects/git/authentyc/leetvibecode/challenges`.
  - Waitlist and email: `/home/node/projects/git/authentyc/authentyc/landing_page/app/api/waitlist/route.ts`.
  - Do not reuse the browser judge in `/home/node/projects/git/authentyc/leetvibecode/launch`; its scores can be forged.

### B. Human feedback network for AI builders

- **Sides.** Developers and their agents call a tool and get real people's verdicts within hours: usability recordings and Indonesian-language answer ratings. Indonesian testers earn per task.
- **Network effect.** Cross-side but saturating: past a few hundred reliable testers, more add little. Multi-homing is high. Disintermediation is low because tasks are small and anonymous.
- **Cold start.** About 50 reliable testers and one task type. Supply is easy; demand is the scarce side, as RentAHuman shows. The AI cannot supply the human side.
- **Why others won't.** They already have: Prolific offers agent access ([Prolific](https://www.prolific.com/mcp)) and small rivals exist ([Hallway Test](https://mcpservers.org/servers/hallwaytest-ai-usability-testing-mcp), [Touchstone](https://mcpservers.org/servers/touchstone-qa-com)). Only a Southeast Asian language panel is defensible.
- **Execution.** Needs payouts to many individuals (owner identity checks; tax treatment unverified) and fraud control. First revenue in 6 to 10 weeks, with a $1,000 to $2,000 payout float. EU and US exposure is light; Indonesian data-protection rules apply.
- **Reuse.** Landing page and LLM wrapper only.

### C. AI quote desk for Indonesian B2B sourcing

- **Sides.** Buyers (local brands seeking contract manufacturers, foreign importers) describe a need once and get comparable quotes. Suppliers get qualified requests. The AI works in both languages around the clock.
- **Network effect.** Cross-side, built one category at a time. Disintermediation is near-total after the first match, so revenue is lead fees.
- **Cold start.** About 30 responsive suppliers in one category, seeded with AI-written listings. The AI cannot inspect factories or take the phone calls these sellers may expect (unverified).
- **Why others won't.** They do: Alibaba markets its Accio agents in Indonesian to exporters and reported 10 million monthly users ([Digital Commerce 360](https://www.digitalcommerce360.com/2026/07/24/alibaba-accio-work-agentic-ai-b2b-sourcing/), [Alibaba Indonesia](https://seller.alibaba.com/id/smart-assistant-agent)). IndoTrading and Ralali cover domestic trade (current health unverified).
- **Execution.** Weak on trust. First revenue in 4 to 6 months. Low capital and low regulatory exposure, since it sells leads and handles no payments.
- **Reuse.** Landing page only.

## 4. Recommendation: option A

| Dates | Milestone (AI operator) |
|---|---|
| Dec 7–13 | Deploy the sandboxed judge on one server. Build a bilingual landing page. Write two tests: reply to a client email with a voice sample, and direct an AI agent to finish a task. |
| Dec 14–27 | Recruit and verify 30 workers through Indonesian-language posts. Publish their profiles. |
| Dec 28–Jan 3 | Accounts, profile pages and certificate share page. Send questions to the lawyer. |
| Jan 4–24 | Run the demand test (section 5), after the holiday lull. Publish 30 Indonesian search pages. |
| Jan 25 | **Gate 1** |
| Jan 25–Feb 7 | Add customer-support and admin tests. Launch the free "test your own applicant" link. Reach 300 verified profiles. |
| Feb 8–14 | Publish 100 English pages from own salary and score data. Directory listings and launch posts. |
| Feb 15 | **Gate 2** |
| Feb 15–28 | Weekly match emails to employers, reply nudges to workers, identity re-checks, first hire stories. |
| Mar 1–7 | Price test and annual plan. **Gate 3** on Mar 7. |

**Leading metrics (weekly):**
- Verified test completions
- Share passing the English bar
- Employer signups and signup-to-paid rate
- Messages per paying employer
- Worker replies within 48 hours
- Confirmed hires

**Kill criteria:**
- Gate 1, 2027-01-25: fewer than 8 intro requests or fewer than 2 payments. Stop.
- Gate 2, 2027-02-15: fewer than 300 verified profiles, 40 employer accounts or 5 paying employers. Stop.
- Gate 3, 2027-03-07: fewer than 10 paying employers (about $500 monthly revenue), fewer than 5 confirmed hires, or reply rate under 40%. Kill.
- Any date: spending passes $1,500.

**Owner tasks:**
1. Pass identity checks once with a merchant-of-record payment provider, which sells on your behalf and handles sales tax, and link a bank account. Whether these providers accept Indonesian sellers is unverified. *(Checked 2026-12-05: Dodo Payments does; see "What the owner needs to do".)*
2. Fund up to $1,500 and open an ads account capped at $300.
3. Buy one fixed-fee consult with an Indonesian lawyer on the job-portal licence, data protection and operator registration.
4. Approve and sign the terms and privacy policy.
5. Postpone the Delaware-plus-Indonesian-company structure. A foreign-owned PT needs IDR 2.5 billion paid-up capital ([UNCTAD](https://investmentpolicy.unctad.org/investment-policy-monitor/measures/5131/indonesia-lowers-paid-up-capital-requirement-for-foreign-owned-limited-liability-companies)).
6. Review progress for 30 minutes a week.

## 5. Risks and the cheapest disproof

- **Demand.** Employers may not want Indonesian staff. My demand evidence is mostly vendor marketing ([Manila Bulletin](https://mb.com.ph/2026/08/06/global-demand-for-filipino-vas-surges-despite-ai-concerns)).
- **AI shrinks entry-level remote work.** The answer is to sell people who are tested on operating AI.
- **Clone or incumbent.** OnlineJobs Indonesia or OnlineJobs.ph could add tests.
- **Scams.** Fake job offers on social media feed scam compounds, with about 5,008 reported Indonesian cases ([Jakarta Post](https://www.thejakartapost.com/opinion/2026/08/12/regional-action-is-a-must-to-combat-human-trafficking.html)). Allow remote roles only, check paying employers, and never charge workers.
- **Low lifetime value.** Employers subscribe briefly and leave, so the model needs constant new demand.
- **Test impersonation and the licence question.** Both are open.

**Cheapest disproof (Jan 4–24, under $500):** show 25 verified profiles behind a $49 checkout. Send traffic from capped search ads and 150 individually written emails to firms already advertising remote roles. Fewer than 8 intro requests or 2 payments means the recommendation is wrong.

## 6. Corrections to the brief

- **Colorado.** The AI Act was repealed and replaced on 2026-05-14. A narrower law starts 2027-01-01 ([Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/06/alerts-technology-fs-colorado-enacts-law-repealing-replacing-landmark-ai-act)).
- **EU.** A provisional deal moves stand-alone high-risk duties to 2027-12-02 ([Pinsent Masons](https://www.pinsentmasons.com/out-law/news/rules-high-risk-ai-delayed-under-eu-omnibus-deal)). Formal adoption is unverified.
- **Mercor.** It is now valued at $20B, not $10B.
- **Confirmed.** Illinois HB 3773 has been in force since 2026-01-01, and California's automated-decision rules bind from 2027-01-01 ([Covington](https://www.globalpolicywatch.com/2026/08/admt-law-roundup-what-employers-need-to-know-about-recent-admt-laws/)).

**Not checked:** the personality-validity figures, NYC LL144, the EU emotion-recognition ban, OpenAI's terms, the dating competitors, and whether authentyc.ai is still live. Reuse claims rest on my own reading of the READMEs and spot-checks, because the delegated code inventory did not finish. The main risk to carry is that Gate 1 falls just after the holiday lull, so a weak result may partly reflect timing.
