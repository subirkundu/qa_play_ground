# Project Flow Specification: QA Playground Bank Account Creation

## 1. Metadata
- **Flow ID:** `QAP-BANK-001`
- **Application:** QA Playground Bank (`https://qaplayground.com/bank/login`)
- **Module:** Authentication, Account Creation & Logout
- **Total Captured Steps:** `18`
- **Screenshot Directory:** `docx_images/media/`
- **Source Format:** Cleaned from step-recorder DOCX export via Pandoc

---

## 2. Flow Objective
Sign in to SecureBank, navigate to **Accounts**, create a new **Savings** account named **Mr. Kundu** with an initial balance of **2000**, accept terms, confirm **$2,000.00** appears, and log out.

---

## 3. Extracted Test Data & Routes
- **Login URL:** `https://qaplayground.com/bank/login`
- **Dashboard URL:** `https://qaplayground.com/bank/dashboard`
- **Accounts URL:** `https://qaplayground.com/bank/accounts`
- **Username:** `standard_user`
- **Password:** `<captured password — externalize/parameterize in test data>`
- **Account Holder / Name:** `Mr. Kundu`
- **Account Type:** `Savings`
- **Initial Balance:** `2000` (displayed as `$2,000.00`)

---

## 4. Step-by-Step User Journey
- **Step 01–02 (Username):** Enter `standard_user` into `Enter username` (recorder captured both Type and Paste; `image1.png`, `image2.png`).
- **Step 03–04 (Password):** Enter password into `Enter password` (recorder captured both Type and Paste; `image3.png`, `image4.png`).
- **Step 05 (Sign In):** Click `Sign in to SecureBank` on `/bank/login` (`image5.png`) -> `/bank/dashboard`.
- **Step 06 (Accounts Nav):** Click link `Accounts` on `/bank/dashboard` (`image6.png`) -> `/bank/accounts`.
- **Step 07 (Open Modal/Form):** Click `Add Account` (`image7.png`).
- **Step 08 (Focus Name):** Click `e.g. Everyday Checking` (`image8.png`).
- **Step 09–10 (Account Name):** Enter `Mr. Kundu` into `e.g. Everyday Checking` (recorder captured both Type and Paste; `image9.png`, `image10.png`).
- **Step 11 (Open Type Selector):** Select `Select type` (`image11.png`).
- **Step 12 (Choose Type):** Select `Savings` (`image12.png`).
- **Step 13 (Balance):** Enter `2000` into balance field (`0.00`; `image13.png`).
- **Step 14 (Verify Visual):** `Click here` (`image14.png` — small `1.16in` capture; inspect before automating).
- **Step 15 (Terms):** Toggle `I accept the terms and conditions` (no screenshot in capture; verify on live DOM).
- **Step 16 (Submit):** Click `Add Account` (`image15.png`).
- **Step 17 (Verify Balance):** Click `$2,000.00` (`image16.png`).
- **Step 18 (Logout):** Click `Logout` (`image17.png`).

---

## 5. Automation & Risk Notes
- Collapse duplicate Type/Paste pairs (01–02, 03–04, 09–10) into single clean fills unless the app requires both.
- Inspect `image14.png` and live DOM for Step 14 and Step 15 before finalizing locators.
- Consider unique/parameterized account names if repeated runs cause duplicates or assertions collide on `$2,000.00`.