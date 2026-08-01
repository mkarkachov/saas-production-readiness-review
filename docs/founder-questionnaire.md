# Founder questionnaire

Send this before the review starts. It should take 30–45 minutes to answer.

**How to answer:** roughly and quickly. "I don't know" and "nobody has ever checked" are useful, honest answers — they tell the reviewer where to look and cost nothing to admit. Guessing to look prepared makes the review worse.

Nothing here asks for credentials, secrets, or customer data. If an answer would require pasting a secret, describe it instead.

---

## 1. Product and business context

1. In two or three sentences, what does the product do, and for whom?
2. Who are your users, and what do they use it *instead of* today?
3. How many organisations or accounts use it? How many are paying?
4. What is the single most important thing the product must never get wrong?
5. What would a customer notice first if the system broke?
6. Is there anything a customer would be entitled to compensation for, or terminate over?

## 2. Why now

7. What prompted you to look for a technical review at this point?
8. What decision are you trying to make in the next one to three months?
   Common ones: launching publicly, hiring the first engineer, signing a larger customer, raising money, taking over from a contractor, cutting costs.
9. Is there a fixed deadline?
10. What are you most worried about? What keeps coming back to you at night?
11. Has anything already gone wrong that you would like understood?

## 3. Team and history

12. Who built the product? Employees, contractors, an agency, you, an AI assistant, or a mix?
13. Who maintains it today, and how many hours a week do they have for it?
14. Has anyone left who had knowledge nobody else has?
15. Do you have full ownership of and access to: the code repository, the cloud accounts, the domain, the third-party service accounts, and the app store listings if applicable?
16. If your current developer became unavailable tomorrow, what would you do?

## 4. How it was built

17. Which parts were written with heavy AI assistance? Which were written by hand?
18. Are there parts of the codebase that nobody currently understands?
19. Are there parts you are afraid to change?
20. Have you ever had to fix something in production manually, by editing data directly?
21. Are there known workarounds or "temporary" solutions still in place?

## 5. Technology (answer as far as you can)

22. What is the main language and framework?
23. Where is it hosted?
24. What database or databases?
25. Which third-party services does it depend on? Which of them receive customer data?
26. Is anything self-hosted or running on a server someone set up by hand?
27. Is there anything unusual you know about — a custom queue, a scheduled script, a service that only one person can restart?

## 6. Users, access, and data

28. How do users sign in? Passwords, social login, magic links, single sign-on?
29. Are there different permission levels? Who can see what?
30. If your product serves multiple companies, what keeps one company's data separate from another's?
31. Who on your team can access customer data in production, and how?
32. What personal or sensitive data do you store — including health, payment, biometric, children's data, government identifiers, or unrestricted free-text notes? Where are the people represented by that data located?
33. Can a customer's data be exported? Can it be deleted on request?
34. Have a customer, investor, insurer, or partner requested any of the following: a security questionnaire, SOC 2, ISO 27001, HIPAA/BAA, PCI DSS, a DPA, data residency, or specific retention and deletion commitments? What exactly was requested, and by when?
35. Have you signed any contract that makes specific promises about security, availability, incident notification, data location, access, retention, or deletion? Do not send the contract; summarise the commitments.

## 7. Reliability and recovery

36. What happens today if the application goes down? Who finds out, and how?
37. Do you have backups? When was one last restored?
38. How long could you be down before it became a serious commercial problem?
39. Have you had an outage? What happened, and how long did it take to recover?
40. Is there anything that would be unrecoverable if it were lost?

## 8. Releasing changes

41. How does a change get from a developer's machine into production?
42. How long does that take, and how often does it happen?
43. Can you undo a bad release? Has that been tried?
44. Do you have automated tests? Roughly what do they cover?
45. Is there a staging or test environment? Does it use real customer data?
46. When something breaks after a release, how do you usually find out?

## 9. Visibility

47. If a user hit an error right now, would you know?
48. Where do you look when something seems wrong?
49. Do you have any monitoring or alerting? Who receives alerts?
50. Can you answer "what did this specific user do last Tuesday?"

## 10. Cost

51. What do you spend monthly on hosting and third-party services?
52. Has that changed sharply? Do you know why?
53. Is any cost tied to usage in a way that could grow faster than revenue?
54. Are you paying for anything you are not sure you use?

## 11. Documentation and handover

55. What documentation exists? Where does it live?
56. Could a new engineer set the project up locally from written instructions?
57. How long do you think it would take a new engineer to make their first useful change?

## 12. Constraints and expectations

58. What is out of bounds for this review?
59. Is there anything you would prefer I did not access?
60. Are there confidentiality requirements or agreements I should know about?
61. What would make this review worth having done, in your words?

---

## What the reviewer does with this

Answers shape scope, not conclusions. Everything here is treated as a verbal statement — useful, but weaker evidence than an artefact, and logged as such in [the evidence log](../templates/evidence-log.md). Where an answer contradicts what the code shows, both get recorded; the gap is often more interesting than either one alone.

Some answers matter more than their length suggests. Questions 15, 16, 37, 43, and 56 have a habit of producing the most urgent findings in an early-stage review — they are all about what happens when a person or a system disappears.
