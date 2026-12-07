# Authentyc plan

Updated 7 December 2026. This replaces every earlier plan; those are in the git history (`git log -- PIVOT_MEMO_2026-12.md`).

## What we are building

A marketplace for hiring AI-native developers: developers who build with AI and can show what they add to it.

- **Developers** take a 45-minute work test with any AI they like, including agents that call the test's API. They get an incomplete brief and old code with undocumented quirks, probe the old code with a limited number of runs, then submit code that hidden tests score out of 100. Their score sits next to what AI alone scores on the same task, and employers see the work behind it: the code, every run, and a voice walkthrough. It is free for developers, always.
- **Employers** search the tested developers and message them through Authentyc, then agree terms with them directly. Access opens in January 2027 at US$49 for 30 days, with no auto-renewal. We are not an agency and take no cut of pay.

**The network effect.** Every tested developer adds a profile that can be compared with every other, so each new employer finds more; every employer who hires makes the test worth taking for the next developer. Every result also calibrates the test, against AI alone and against other developers, which no CV site or job board can copy.

LeetVibeCode, the earlier AI-coding challenge site, is folded into this test; its site redirects here and its repository is archived.

## Positioning (decided 7 December 2026)

- Lead with AI-native developers. Southeast Asia is the second selling point: recruiting starts in Indonesia, one hour behind Singapore, with expected pay and availability shown up front.
- Developers only, for now.
- Developers and employers can sign up from anywhere except the EU, the EEA and the UK (until we can meet the GDPR) and Cuba, Iran and North Korea (comprehensive US sanctions). The list is `landing_page/lib/countries.ts`.
- All work is remote.

## Rules

- Developers never pay.
- No AI judges people and we never infer personality: scores come from hidden tests, and employers decide whom to contact.
- Say developers "beat AI alone" only after real developers beat the AI-alone line on the same task.
- Employers will message developers through us; a developer's email address is never shown.
- Hidden tests, quirks, reference solutions, outreach lists and research notes stay in the private ops folder, never in this public repo.
- No recruiting posts or employer emails until the product is coherent and the founder has used it end to end.
- No spending until there is traction: free tiers only.

## Stages

1. **Can AI alone pass the test?** Done. A plain coding task failed: pasting the brief into a chatbot solved it.
2. **Redesign the test.** Done. Probe-and-build passed: the strongest chatbot given only the brief scores 30, and with 12 runs an agent alone scored 72 and 86 on the two variants measured, because the score depends on what the candidate chooses to test. Whether a person reaches 100 within the budget is not yet known; the founder's run in stage 4 is the first data point.
3. **One product.** Developer sign-up, the test, profiles and the employer list on one site, with the privacy policy and terms to match. In progress (the `ai-native-developers` branch). The new privacy policy and terms go live only after an independent review says OK.
4. **The founder takes the test** end to end as a developer and reviews the result as an employer would.
5. **Recruit developers**, starting in Indonesia, through free channels.
6. **January 2027: employers get access**, and the gate below decides whether to continue.

**The gate (4–24 January 2027, no spend):** show at least 25 tested developers behind the US$49 checkout. Fewer than 8 contact requests or 2 payments means the plan is wrong.

## To do

Before real developers take the test:
- A bigger pool of quirks, so variants differ more and a leaked variant helps less, and a second task family. Then fix the run budget (12 to 16), since a bigger pool changes the difficulty.
- Measure the time budget and the agent-alone baseline for every active variant.

Before employers get access:
- Employer accounts and search: profiles, filters, and the work behind each score.
- The message relay from employers to developers, by email.
- Payments, through a merchant of record that accepts an Indonesian individual, and a refund policy on the site. The one we applied to answered on 7 December that hiring products get extra review and that a paid directory may count as a multi-vendor platform, which it may not accept; we asked for a person to rule on that. Find a second merchant of record in case the answer is no. Either way: no payment link before search works, and the site must show the offer, the refund policy and how developers opt in.
- GitHub sign-in, to confirm that the GitHub profile a developer gives is theirs.
- Ask for consent before PostHog analytics, by 16 January 2027.
- Move off Vercel's free Hobby plan, which forbids commercial use, before the first payment.
- Check the US rules on automated hiring tools against how employers use the score: NYC Local Law 144 (bias audits), Illinois HB 3773 (in force since 1 January 2026), and Colorado's replacement AI law and California's automated-decision rules (both from 1 January 2027).

Legal:
- By 20 December 2026, check whether Indonesia's Permenaker 14/2025 requires a licence to connect Indonesian developers with foreign employers.
- Answer data requests to hello@authentyc.ai within 72 hours, as the privacy policy promises.

## Risks

- **Demand.** Employers may not pay to search tested developers. Evidence so far is mostly vendor marketing; the gate tests it.
- **AI gets better.** The gap between a developer and AI alone may close. The test has to measure what people add (judgment on incomplete specs and undocumented behaviour), and the AI-alone line must be measured again with each new model.
- **Weak lock-in.** Employers and developers use several platforms and leave after a hire, so lifetime value is low and demand must keep coming. The comparable scores are the defence.
- **Cheating.** Someone else takes the test: the voice walkthrough of your own code is the first check, and a recorded re-check on a fresh variant can follow. The task leaks: variants and the quirk pool.
- **Scams in our name.** Fake job offers lure Indonesians abroad. We never charge developers, allow remote work only, and will check paying employers.
- **Copycats.** A large hiring platform could add a test like this; our edge is calibration data and focus.
