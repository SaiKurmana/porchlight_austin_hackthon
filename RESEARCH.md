# Why start with housing access in Austin?

Research reviewed December 12, 2026

## Evidence and decision

Austin’s [2025 Community Survey](https://www.austintexas.gov/budget-excellence/community-survey), released in May 2026, included 2,080 households with at least 200 per council district. The [major city service priority analysis, PDF page 114](https://services.austintexas.gov/edims/document.cfm?id=474620#page=114) ranks homelessness reduction first on the combined importance and satisfaction measure. Traffic flow ranked second.

| City service | Selected as a priority | Satisfied | Rank for improvement |
| --- | ---: | ---: | ---: |
| Efforts to reduce homelessness | 42% | 22% | 1 |
| Traffic flow on major streets | 30% | 22% | 2 |
| Police services | 28% | 40% | 3 |

The survey measures public priorities. It does not tell us that 42% of residents need shelter or that navigation is the top complaint of every resident. The narrower product choice comes from [Austin Housing’s community consultations, PDF page 171](https://services.austintexas.gov/edims/document.cfm?id=454925#page=171). Catholic Charities and Sunrise participants described the work of coordinating across agencies as a major obstacle and recommended a common entry point. This is qualitative evidence. Request totals from [Austin 311](https://data.austintexas.gov/stories/s/Austin-3-1-1-Story/qn7e-wyb2) omit some sensitive requests, so they are a poor basis for estimating housing need.

## Where residents lose time

- A renter may find an old application. The city’s [I Belong in Austin application portal](https://www.austintexas.gov/housing/rental-assistance) closed in 2026. The separate [Neighborhood Services rent line](https://www.austintexas.gov/services/get-help-neighborhood-centers) takes requests by telephone and lists limited funds.
- A shelter address can look like an intake location. [ARCH and Eighth Street](https://www.austintexas.gov/homeless-strategies/shelters) route residents through Sunrise. The city and [Salvation Army](https://southernusa.salvationarmy.org/texas-austin/faq) give different street numbers for Austin Shelter for Women and Children. The guide points to the common phone number first.
- A [Coordinated Assessment](https://www.austinecho.org/gethelp/) connects a person to longer-term housing programs. It cannot promise shelter tonight. The city already provides [Open Now](https://www.austintexas.gov/opennow) for everyday needs. Porchlight adds intake steps, suggested questions and follow-up tracking.

## Adaptation

Punto Verde Manta lets neighbors mark, adopt and resolve problems on a shared map. Porchlight places public providers on a map. A person can save a resource, mark it contacted, record a follow-up date and close it privately. The guide has 18 entries including 12 mapped providers. Six suggested routes cover immediate shelter, rent arrears, landlord problems, utilities, affordable housing and helping a neighbor.

## Validation and pilot

The source audit found a phone match for 15 entries, two pages without a listed number to verify, and one automated access failure for St. Austin. A separate manual source review covered that listing. Matches only establish that digits appear on a page. No availability, case outcome or resident usability result was measured. The API integration has fixture tests and needs a Tavily credential for a live end-to-end run.

For a pilot, ask residents and navigators to try the same tasks with the existing city pages and Porchlight in alternating order. Use the primary measure of reaching the correct intake route on the first attempt. Record time, misdirected trips, incorrect assumptions about availability and the ability to explain the next step. Include Spanish speakers and phone-only access. Do not collect case histories or exact locations.
