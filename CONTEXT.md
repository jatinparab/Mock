# AskRIA

AskRIA is an internal knowledge assistant for employees who need answers from organizational policies, documents, and source data without knowing which document or team owns the answer.

## Language

**Employee**:
A member of the organization who asks AskRIA work-related questions.
_Avoid_: End user, customer

**New Joiner**:
An **Employee** who is unfamiliar with the organization's policies, documents, teams, and internal terminology.
_Avoid_: New user, beginner

**Work Question**:
A question an **Employee** asks about organizational policies, documents, processes, or source-owned knowledge.
_Avoid_: Query, prompt

**HR Policy Question**:
A **Work Question** about HR policies, benefits, onboarding, conduct, expenses, travel, or related employee processes.
_Avoid_: General company question

**Cited Answer**:
An answer that names the source documents or records used to support it.
_Avoid_: Response, AI answer

**Guided Answer**:
An answer broken into steps when the **Work Question** involves a process, decision, or sequence of actions.
_Avoid_: Step-by-step response

**Source Document**:
An organizational policy or internal document that AskRIA can search to support a **Cited Answer**.
_Avoid_: Data source, knowledge base item

**HRBP**:
The Human Resources Business Partner an **Employee** can contact when AskRIA is unsure or the policy answer needs human verification.
_Avoid_: HR person, owner

**HR Service Centre**:
The HR support channel an **Employee** can email when AskRIA is unsure or cannot find a policy-backed answer.
_Avoid_: Helpdesk, support team

**Policy Helper**:
A small interactive element embedded in a **Cited Answer** to help an **Employee** apply policy guidance to their situation.
_Avoid_: Generated UI, widget

**Enterprise Policy Assistant**:
The MVP positioning for AskRIA: a calm, trustworthy HR and policy assistant for employees, not a general-purpose consumer chatbot.
_Avoid_: Generic chatbot, company-wide assistant

## Relationships

- A **New Joiner** is a type of **Employee**
- An **Employee** asks one or more **Work Questions**
- An **HR Policy Question** is the MVP's primary type of **Work Question**
- A **Cited Answer** responds to one **Work Question**
- A **Guided Answer** is a type of **Cited Answer**
- A **Cited Answer** is supported by one or more **Source Documents**
- An uncertain answer routes an **Employee** to their **HRBP** or the **HR Service Centre**
- A **Policy Helper** can appear inside a **Cited Answer**
- AskRIA is positioned as an **Enterprise Policy Assistant** for the MVP

## Example Dialogue

> **Dev:** "Should the first screen assume the user knows where to look?"
> **Domain expert:** "No. An **Employee** may have a **Work Question** without knowing which policy, document, or team owns the answer."
>
> **Dev:** "Can AskRIA answer without showing sources?"
> **Domain expert:** "Citations are important. A **Cited Answer** should make the supporting documents visible."
>
> **Dev:** "Does the MVP answer from chat tools, tickets, HRMS, or spreadsheets?"
> **Domain expert:** "No. MVP **Source Documents** are strictly policies and documents."
>
> **Dev:** "What should AskRIA do when it is unsure?"
> **Domain expert:** "It should say it is unsure and tell the **Employee** they can reach out to their **HRBP** or email the **HR Service Centre**."
>
> **Dev:** "Should AskRIA present itself as a general company assistant?"
> **Domain expert:** "For the MVP, it should feel like an HR and policy assistant, while the AskRIA name can remain broad enough for future expansion."
>
> **Dev:** "What should generated interactive elements look like in the MVP?"
> **Domain expert:** "They should be HR-specific **Policy Helpers**, such as an eligibility checklist inside a cited answer."
>
> **Dev:** "What should the interface feel like?"
> **Domain expert:** "Calm enterprise polish: high trust, readable citations, subtle color, and a work-tool chat surface."

## Flagged Ambiguities

- "user" was used broadly; resolved: the MVP primary user is an **Employee**, with **New Joiner** as an important subtype.
- "answer" was underspecified; resolved: the MVP should prefer **Cited Answers**, with **Guided Answers** for process-heavy questions.
- "source data" was broad; resolved: MVP **Source Documents** are only policies and internal documents, not tools or operational systems.
- "fallback" was unresolved; resolved: uncertain answers should route to the **HRBP** or **HR Service Centre**.
- "work questions" was broad for MVP; resolved: the MVP should focus visibly on **HR Policy Questions**.
- "interactive elements" was broad; resolved: MVP generated UI should be framed as **Policy Helpers**, especially checklist-style helpers.
- "visual personality" was unresolved; resolved: AskRIA should feel like an **Enterprise Policy Assistant** with calm polish and visible trust cues.
