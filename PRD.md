# Porchlight Austin product requirements

**Working draft v0.2** for the public hackathon demo and proposed resident pilot  
December 12, 2026

**Decision requested.** Approve a supervised pilot to test whether Austin residents can identify the right service and contact method on their first attempt. The app is public as a hackathon demo. Before it is promoted to residents, the team should check the listings with each provider, review the Spanish text and assign responsibility for corrections.

## The resident problem

A renter looking for help may find a nearby office, a closed application portal and a phone number for a different program. Which one should they try first?

Austin’s [2025 Community Survey](https://www.austintexas.gov/budget-excellence/community-survey) covered 2,080 households. Reducing homelessness ranked first among major city services for improvement. In the [priority analysis on page 114](https://services.austintexas.gov/edims/document.cfm?id=474620#page=114), 42% selected it as a priority and 22% reported satisfaction. These figures describe public priorities. They do not estimate how many residents need housing.

In [Austin Housing’s community consultations](https://services.austintexas.gov/edims/document.cfm?id=454925#page=171), providers identified navigating several agencies as a major barrier. Porchlight addresses that specific problem by explaining how to start a request, what to prepare and what to do if the first option fails.

## What the first release covers

| Area | Product decision |
| --- | --- |
| Primary users | Austin and Travis County residents seeking housing help, including people using a phone or shared device. |
| Secondary users | A neighbor, family member or navigator helping someone else without creating a public record about that person. |
| Current product | The [live demo](https://porchlight-austin.vercel.app) offers English and Spanish guidance for 18 resources, with [source code](https://github.com/SaiKurmana/porchlight_austin_hackthon) public. Twelve have map pins. Six have no mapped address. |
| Scope boundary | Providers make eligibility and admission decisions. Porchlight does not file applications, reserve beds, submit 311 reports, give legal advice or track official cases. |

**Success means** a resident can name an appropriate provider, describe the correct first action and explain what remains uncertain. A bookmark or a phone tap alone cannot establish success.

## Six paths through the guide

**Help me choose** starts with the resident’s situation. The default order below reflects the saved app. The last column defines the proposed standard for pilot testing. Reviewers should accept any equivalent route they approve before the session.

| Resident’s situation | Recommended first step | What a correct answer includes |
| --- | --- | --- |
| “I need somewhere to stay tonight.” | Start with Texas 211 for current referrals. Ask Sunrise about [city shelter waitlists](https://www.austintexas.gov/homeless-strategies/shelters) on weekdays. | The resident knows to call before traveling. A shelter pin or waitlist does not guarantee a bed. |
| “I’m behind on rent.” | Call the [Austin Public Health rent line](https://www.austintexas.gov/services/get-help-neighborhood-centers) at 512-972-5780. If there is an eviction notice, also show legal aid. | The resident avoids a walk-in trip and the closed [I Belong in Austin portal](https://www.austintexas.gov/housing/rental-assistance). Funding is limited. |
| “I have a notice or a landlord problem.” | Show [Texas RioGrande Legal Aid](https://www.trla.org/help) for eviction papers and [Austin Tenants Council](https://www.trla.org/atc) for repairs or disputes. | The resident distinguishes the two routes and knows to mention a hearing date when calling. |
| “I can’t pay a utility bill.” | For a City of Austin bill, start with [Plus 1](https://coautilities.com/wps/wcm/connect/occ/coa/util/support/customer-assistance/plus-1). Offer Travis County contacts as alternatives. | The resident knows a partner agency handles applications and can explain a shutoff notice. |
| “I need housing for the longer term.” | Use [Austin’s apartment search](https://www.austintexas.gov/housing/programs/affordable-housing-online-search-tool-ahost) for lower rent. Explain [Coordinated Assessment](https://www.austinecho.org/gethelp/) for someone without housing. | The resident chooses based on the situation and understands that neither route secures a bed tonight. |
| “I’m helping someone else.” | Ask [Austin 311](https://www.austintexas.gov/3-1-1/contact) about outreach. Offer 211 as another referral route. | The helper knows where to call without posting a person’s location. Direct immediate emergencies to 911. |

### Example of a successful handoff

A renter chooses “I’m behind on rent,” opens Austin Public Health and sees “Phone only.” They ask whether requests are open and how to send documents. If they cannot get through, they can save the resource, set a follow-up date and try another listed contact.

## Resident experience and acceptance criteria

The baseline is the standalone Next.js project, version 1.0.0. **Built** means the feature exists in that source. **Gap** identifies work proposed before the pilot. Each test applies in English and Spanish unless otherwise stated.

| ID and status | Requirement | Acceptance test |
| --- | --- | --- |
| R1  Built | Search by service, provider or ZIP. Filter by category and contact method. | Searching “78741” returns the Ruiz clinic. An unmatched search offers a reset and 211. A ZIP match never establishes eligibility. |
| R2  Built | Guide a resident without requiring a search. | Start with filters active, then choose rent arrears. Prior filters clear, Austin Public Health appears first and four contacts remain. |
| R3  Built | Make the list usable without a map or GPS. | Deny location access. All 18 entries remain available. Filtering for shelter and waitlist returns ARCH and Eighth Street. Selecting either pin opens its matching record. |
| R4  Built | Give a usable first action. | Each detail view states how to start, what to prepare, a suggested question and a source. Show hours when known. A call link opens the dialer. |
| R5  Built | Let the resident manage a plan. | Save a resource, set “Follow up” and a date, then reload. Both persist in the same browser. The resident can print the plan or remove the entry. Dates do not trigger alerts. |
| R6  Gap | Preserve urgent and phone-only routes when sorting. | Select “tonight” and sort by distance. Keep 211 visible above the sorted offices. In map-only results, show how many services have no pin and offer a list view. |
| R7  Gap | Distinguish office location from application access. | A filter for walk-ins must never suggest shelter admission at Sunrise. Label the walk-in service as assessment and the shelter waitlist as a phone request. |

**Plan states.** A saved item starts at “To contact.” The resident can choose “Contacted,” “Follow up” or “Done” in any order. These labels describe the resident’s own progress. No provider receives them.

## Tavily checks and content ownership

**Resident-facing rule.** The reviewed listing remains available during a failed check. A matching number establishes only that the digits appeared on a page. It does not establish hours, availability, eligibility or funding.

### Current behavior

The server accepts a resource ID and an optional key at `POST /api/check`. It builds the query from the public listing. [Tavily Search](https://docs.tavily.com/documentation/api-reference/endpoint/search) looks for related pages on approved domains. [Tavily Extract](https://docs.tavily.com/documentation/api-reference/endpoint/extract) reads the listing’s source URLs. Without a key, the server tries the provider pages directly. No check edits the directory.

Every listing card shows the latest result with its method and time, for example “Phone confirmed on source page · Tavily · 2:27 PM CT”. **Check all sources with Tavily** runs every listing at once through `POST /api/status`. Results are stored in a shared Redis database and reused for ten minutes, so many visitors cost one run. The server holds the Tavily key, so residents never enter one. A phone number written with letters, such as 956-996-TRLA (8752), still matches.

| Result | What the resident should see | What the reviewer should do |
| --- | --- | --- |
| Match | The number appears on a linked page. Show the check time and method. | Confirm that the number serves this program and contact purpose. |
| Page found | A page responded for a listing with no stored phone number. | Review the online or in-person instructions manually. |
| Review | The number could not be matched. Offer the original link. | Compare the provider’s page with the city page before editing either language. |
| Unavailable or partial | Say which check failed. Keep the reviewed instructions and links. | Retry or contact the provider. Search results alone cannot verify a phone number. |

**Shared-key limits.** Each visitor IP gets 10 single checks per hour and the whole app 300 per day. Check-all runs at most once a minute and eight times a day. Counters live in Redis, so restarts do not reset them. These limits slow abuse but do not replace a spending cap on the Tavily account.

### Proposed maintenance workflow

**C1. Assign a reviewer.** Record each listing’s owner, review date, source URLs and next review date. Start with weekly checks for shelter and urgent rent routes and monthly checks for other entries. These intervals need owner approval.

**C2. Surface disagreements.** The current checker can report a match from one page even when another disagrees. Preserve each source result separately. Where an entrance is disputed, suppress directions and ask the resident to call first.

**C3. Publish corrections.** A reviewer checks the contact method, updates both languages and records the evidence. A second reviewer checks critical changes before release. Restore the prior instructions if a correction creates an unsafe route.

## Pilot readiness and release checks

Each P0 item must pass before the proposed pilot. Keep API key entry hidden from residents in all cases. Individual owners and launch dates remain open.

| Owner and priority | Work to complete | Evidence required |
| --- | --- | --- |
| Content lead, P0 | Review all 18 listings and the six suggested routes. Recheck any conflicting address or service day. | A dated record for every listing, with a working fallback when the provider cannot confirm a detail. |
| Product and design, P0 | Resolve R6 and R7. Make the first action understandable in list and map views. | A reviewer can complete all six paths at a 360-pixel screen width, with location permission denied. |
| Language and accessibility reviewers, P0 | Review Spanish wording and test the critical paths with keyboard navigation, a screen reader and 200% text zoom. | Both languages lead to equivalent actions. Controls have spoken labels, visible focus and no focus traps. |
| Engineering, P0 | Check privacy on a shared device. Add a clear-all control for the plan and explain storage before the first save. | Clear the plan and reload. No saved entries return. If browser storage is blocked, warn that changes will be lost. |
| Engineering, P0 (largely done) | Live Tavily uses a server key, shared limits and tested failures. Set a spending cap on the Tavily account. | Done: live audit of all 18 listings, bad-credential and failed-extract tests, Redis-backed limits. Open: confirm the spending cap and test quota exhaustion against the real service. |

### What is already verified

Five automated tests pass, covering listing data, Tavily domain restriction, changed-number review, extraction failures and vanity-spelled phone numbers. A live Tavily audit of all 18 listings on December 12, 2026 returned 16 phone matches and 2 pages that responded, where the listing has no stored phone number. The audit found two issues, both resolved. The matcher missed a vanity-spelled number for Texas RioGrande Legal Aid. The listed Austin Community Court number, 512-974-4880, is the Court Operations line on the city contact page. The listing now uses 512-974-4879, labeled Homeless Services, because it better fits walk-in help. The Tavily tests in the test suite still use simulated responses. Resident outcomes, accessibility conformance and agency review of the content remain unverified.

**Privacy test.** Inspect requests and logs during search, location sorting, saving and checking. Search text, coordinates and plan contents must stay in the browser. Exclude secrets from logs, source control and client bundles.

## Pilot design and release decision

**Hypothesis.** More residents will identify the correct first action using Porchlight than using existing government pages alone. The proposed pilot tests navigation. It cannot measure the effect on homelessness or program capacity.

### Proposed study

Recruit 12 participants, six using English and six using Spanish. Include residents who rely on a phone and people who regularly help others. Use fictional scenarios. Do not request personal case details or place real calls during testing.

Each person tries three tasks with Porchlight and three with existing city pages. Rotate the six situations and alternate which tool comes first. This yields 36 attempts per tool, including 18 in each language. Reviewers agree on acceptable routes before testing.

| Proposed measure | How to score it | Pilot threshold |
| --- | --- | --- |
| Correct first action | Count a task when the first chosen provider and contact method both match an accepted answer. Count abandoned tasks as misses. | At least 31 of 36 with Porchlight and at least four more correct attempts than the comparison. |
| Language coverage | Report correct attempts separately by language. Record which task caused each miss. | At least 15 of 18 correct in each language. |
| Time to action | Time from seeing the scenario to naming the correct next step. Report misses separately. | Median of two minutes or less among successful attempts. |
| Critical errors | Count any instruction that prompts an unsafe trip, guarantees help or exposes private information. | Zero. Pause the affected route immediately if one occurs. |

### Decision after the pilot

**Expand cautiously** if the thresholds are met, no critical issues remain and a named reviewer accepts ongoing responsibility. The sample is small. Treat results as directional and report raw counts alongside rates.

**Revise and repeat** if a threshold is missed. Prioritize mistakes that send someone to the wrong place. Defer new city services, account sync and automated reminders until the housing routes work reliably.
