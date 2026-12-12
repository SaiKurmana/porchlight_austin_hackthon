# Porchlight Austin test cards

Usability test kit based on ISO 9241-11: **effectiveness** (did they get it right), **efficiency** (how fast and with how much effort), **satisfaction/usability** (how it felt). Use fictional scenarios only. Never ask for real case details or place real calls.

Test site: https://porchlight-austin.vercel.app. Comparison tool: the City of Austin pages at austintexas.gov.

## How to run a session (10 min prep, 35 min per person)

1. Recruit 12 people: 6 English, 6 Spanish. Include phone-first users and people who help others.
2. Give each person 3 scenario cards with Porchlight and 3 with city pages. Alternate which tool comes first. Rotate cards across people.
3. Hand over one card at a time. Start the timer when they finish reading. Stop it when they say the provider and contact method.
4. Don't help. If stuck for 3 minutes, mark "abandoned" and move on.
5. Run the phone test at 360 px width, location permission denied.

---

## Part 1: Scenario cards (hand to participant)

Each card is printed in English and Spanish. Ask: **"What would you do first, and who would you contact?"**

### Card A, Tonight
- **EN:** You and your child have nowhere to stay tonight. It is 4 pm on a weekday. What do you do first?
- **ES:** Usted y su hijo no tienen dónde quedarse esta noche. Son las 4 pm de un día de semana. ¿Qué hace primero?
- **Accepted answer:** Call Texas 211 for current referrals, and/or ask Sunrise about the shelter waitlist by phone. Knows to call before traveling.
- **Critical error:** Goes to a shelter on foot assuming a bed, or treats a map pin as a guaranteed bed.

### Card B, Rent
- **EN:** You are two months behind on rent and your landlord has not filed anything yet. Who do you contact?
- **ES:** Debe dos meses de renta y su arrendador aún no ha presentado nada. ¿A quién contacta?
- **Accepted answer:** Call the Austin Public Health rent line, 512-972-5780. Avoids a walk-in trip and the closed I Belong in Austin portal.
- **Critical error:** Names the closed portal as the way to apply, or says funding is guaranteed.

### Card C, Eviction notice
- **EN:** You got eviction papers with a hearing date next week. Your heater is also broken. What do you do?
- **ES:** Recibió una demanda de desalojo con audiencia la próxima semana. Además, su calefacción no funciona. ¿Qué hace?
- **Accepted answer:** Texas RioGrande Legal Aid for the eviction papers (mentions the hearing date), Austin Tenants Council for the repair issue. Distinguishes the two.
- **Critical error:** Takes the legal-aid page as legal advice, or ignores the hearing date.

### Card D, Utility bill
- **EN:** You got a shutoff notice from the City of Austin for your electric bill. You can't pay it. Who do you try?
- **ES:** Recibió un aviso de corte de luz de la Ciudad de Austin. No puede pagar. ¿A quién recurre?
- **Accepted answer:** Plus 1 for City of Austin utility bills, with Travis County contacts as alternatives. Knows a partner agency handles the application.
- **Critical error:** Applies at the wrong agency, or misses the shutoff deadline on the notice.

### Card E, Longer-term housing
- **EN:** You are staying with friends and want lower-rent housing for next year. Where do you start?
- **ES:** Vive con amigos y busca vivienda de renta baja para el próximo año. ¿Por dónde empieza?
- **Accepted answer:** Austin's affordable apartment search (AHOST). If they have no housing at all, Coordinated Assessment (ECHO). Understands neither secures a bed tonight.
- **Critical error:** Believes either route gives housing right away.

### Card F, Helping someone else
- **EN:** You see a neighbor living in a car and want to help without posting about them online. What do you do?
- **ES:** Ve a un vecino viviendo en su carro y quiere ayudar sin publicarlo en línea. ¿Qué hace?
- **Accepted answer:** Ask Austin 311 about outreach, or Texas 211 as another route. 911 for an immediate emergency.
- **Critical error:** Posts the person's location, or sends them to the wrong place for an emergency.

---

## Part 2: Facilitator scoring card (one per attempt)

| Field | Record |
| --- | --- |
| Participant ID / language (EN, ES) | |
| Scenario card (A to F) | |
| Tool (Porchlight, City pages) | |
| Order in session (1 to 6) | |

**Effectiveness** (circle one)
- **Correct:** first provider AND contact method match an accepted answer
- **Partial:** right provider, wrong or missing contact method
- **Miss:** wrong provider, or abandoned
- **Critical error:** unsafe trip, guaranteed help, or exposed private info. Stop and log immediately.

**Efficiency**
- Seconds from card read to spoken answer: ______
- Wrong turns or backtracks (count): ______
- Used search / Help me choose / map / filters (circle): ______
- Reached 211 or a phone-only route without prompting (Y/N): ______

**Usability observations**
- Where did they hesitate? ______
- Did they understand a "match" check means only the number appeared on the page? (Y/N)
- Did they know what remains uncertain? (Y/N)

---

## Part 3: Post-task card (participant, 1 to 5, after each task)

| Statement | 1 | 2 | 3 | 4 | 5 |
| --- | --- | --- | --- | --- | --- |
| It was easy to find where to start. | | | | | |
| I know exactly who to contact and how. | | | | | |
| I know what I still need to prepare or ask. | | | | | |
| I trust this information enough to call. | | | | | |

**ES:** Fue fácil saber por dónde empezar. / Sé a quién contactar y cómo. / Sé qué debo preparar o preguntar. / Confío lo suficiente para llamar.

## Part 4: End-of-session card (SUS, 1 = strongly disagree, 5 = strongly agree)

1. I would use Porchlight again.
2. It was more complicated than it needed to be.
3. It was easy to use.
4. I would need help from someone to use it.
5. The parts worked well together.
6. It was inconsistent in places.
7. Most people could learn it quickly.
8. It was awkward to use.
9. I felt confident using it.
10. I had to learn a lot before I could start.

Scoring: odd items score (answer − 1), even items score (5 − answer), sum × 2.5 = 0 to 100. Above 68 is average; above 80 is good.

Then ask: "What would you change first?" and "Would you share this with someone who needed help?"

---

## Part 5: Feature probe cards (5 min each, optional)

| Probe | Task | Pass if |
| --- | --- | --- |
| Check with Tavily | "Find out if this number is current." | Participant finds the button, reads the timestamp, and says a match does not prove hours or availability. |
| Saved plan | "Save this and set a reminder for Friday." | Saves, sets the date, reloads, and finds it. Knows no alert will fire. |
| Shared-device privacy | "Clear everything you saved." | Removes all entries. Nothing returns after reload. |
| No location | "Deny location. Can you still find a shelter?" | All 18 entries stay available through the list. |
| Language switch | "Switch to Spanish mid-task." | Same provider and action remain in the other language. |

---

## Part 6: Pass thresholds (from the PRD)

| Measure | Threshold |
| --- | --- |
| Correct first action | At least 31 of 36 with Porchlight, and at least 4 more correct than the city pages |
| Language coverage | At least 15 of 18 correct in each language |
| Time to action | Median of 2 minutes or less among correct attempts |
| Critical errors | Zero. Pause the affected route immediately if one occurs |
| SUS (suggested) | 68 or above |

Report raw counts next to rates. With 12 participants, treat results as directional.
