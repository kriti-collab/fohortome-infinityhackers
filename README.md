# FohorToMe: Smarter Waste Sorting

# Build FohorToMe — AI-Powered Waste Identification and Responsible Disposal Platform

Build a responsive, PROTOTYPE **WEBSITE (not a native mobile application)** called **FohorToMe**, with the slogan:

**"Small Things Make Big Change."**

## 1. PROJECT OVERVIEW

FohorToMe is a climate-action and waste-management platform designed primarily for people in Nepal.

Its main purpose is to help users:

1. Upload a photograph of waste.
2. Identify the waste material using AI.
3. Understand how to dispose of it responsibly.
4. Find relevant recycling or collection organisations.
5. Learn about environmental issues and participate in simple waste-reduction challenges.

This is a hackathon prototype. Prioritise a genuinely working core experience over an excessive number of decorative features.

**Priority order:**
1. Image upload and actual AI identification.
2. Accurate disposal guidance.
3. Recycling organisation directory.
4. Points and challenges.
5. Climate education and fact cards.

Build the complete initial implementation in one pass where feasible. If a feature cannot be implemented reliably, do not simulate its functionality or pretend it works.

---

## 2. TECHNICAL REQUIREMENTS

### Architecture
- Use the existing Lovable project and its connected GitHub repository.
- Do not create a new repository or rebuild an unrelated project.
- Use Lovable's available built-in AI capability for image identification, provided it supports genuine server-side vision requests.
- Keep AI calls on the server side. Never expose API keys or secrets in frontend code.
- Keep all AI identification logic in one dedicated server-side module containing a single public function: `analyzeWaste(image)`.
- No other module should call the AI provider directly.
- Validate the AI response against a strict JSON schema before returning it to the frontend.
- Keep disposal rules, organisation listings, climate facts and challenges in separate data files.
- Do not create login or authentication functionality.
- Do not create database tables for this prototype.
- Store user progress locally using localStorage.
- Handle missing, empty, outdated or corrupted localStorage data safely.
- Keep the code modular, readable and easy to extend.

If Lovable's built-in AI requires additional configuration, credits, secrets or deployment support, clearly identify what is required. Never replace an unavailable AI integration with fake predictions.

### AI response format

The AI identification function must return validated JSON with this structure:

{
  "status": "ok | unsure | not_waste",
  "itemName": "Identified item or null",
  "category": "organic | paper_cardboard | plastic | glass | metal | e_waste | textile | hazardous | mixed | unidentified",
  "material": "Identified material or null",
  "confidence": "sure | unsure",
  "reason": "Short explanation of the identification"
}

Rules:
- Do not invent an identification when the image is unclear.
- Use `unsure` when confidence is insufficient.
- Use `not_waste` when the uploaded image does not appear to contain waste.
- Never display fabricated confidence scores.
- Never return a successful result when the AI request has failed.
- Distinguish between AI-identified categories and categories selected manually by the user.

---

## 3. WEBSITE NAVIGATION

Create responsive navigation with these pages:

- Home
- Directory
- Challenges
- Learn

Use a simple navigation bar on desktop and an appropriate mobile navigation layout.

The Home page must prioritise the waste-upload interface.

---

## 4. HOME — WASTE UPLOAD AND IDENTIFICATION

### Upload interface

Allow users to:
- Select an image using a file picker.
- Drag and drop an image into the upload area.
- Preview the selected image.
- Remove the image and select another.

Accepted formats:
- JPG / JPEG
- PNG
- WEBP

Requirements:
- Resize images to a maximum dimension of 1024 pixels while preserving aspect ratio.
- Validate file type and size before processing.
- Display understandable error messages for invalid files.
- Do not upload or analyse anything automatically.
- Only send the image for identification after the user clicks the Identify button.

Display this privacy notice:

"Don't upload photos of people or private documents."

Do not implement live camera scanning.

### AI identification

When the user clicks Identify:
1. Validate the selected image.
2. Display a loading indicator.
3. Send the image to the server-side `analyzeWaste(image)` function.
4. Validate the returned JSON.
5. Display the appropriate result.

Handle these states explicitly:
- Loading
- Successful identification
- Uncertain identification
- Image is not waste
- Invalid image
- Network or server error
- AI configuration or credit unavailable

If the AI service is unavailable, explain that identification is temporarily unavailable. Never show a random, sample or hardcoded prediction as an AI result.

### Manual correction

If identification is uncertain or incorrect, let users select a category manually.

Label manually selected categories clearly:

"Selected by you"

Always provide:

"Wrong result? Change category"

A manual category selection must still allow the user to access the predefined disposal guidance.

---

## 5. IDENTIFICATION RESULTS AND DISPOSAL GUIDANCE

The result page should display:

- Uploaded image.
- Identified item name.
- Waste category.
- Identified material.
- Confidence status.
- Short explanation of the identification.

### Disposal advice

IMPORTANT: Disposal advice must come from the predefined disposal rules file, NOT directly from the AI-generated response.

For each category, provide:

1. Biodegradable: Yes / No / Depends.
2. Recyclable: Yes / No / Depends.
3. Reusable: Yes / No / Depends.
4. Compostable: Yes / No / Depends.
5. How to prepare the waste.
6. How to dispose of it responsibly.
7. Relevant safety precautions.
8. Three small practical actions under "What can I do?"

Do not force every item into a simple biodegradable/non-biodegradable classification.

Use cautious wording when disposal requirements depend on local facilities or collection services.

Include appropriate additional warnings for electronic waste and hazardous materials. Do not encourage users to dismantle hazardous products or handle dangerous materials themselves.

### Organisation recommendations

Show relevant organisations based on the selected waste category.

If there are no relevant listings, display:

"No checked listing yet."

---

## 6. RECYCLING AND COLLECTION DIRECTORY

Create a searchable and filterable directory.

Filters should include:
- Organic
- Paper and cardboard
- Plastic
- Glass
- Metal
- E-waste
- Textile
- Hazardous
- Other / mixed

Each listing should display:
- Organisation name.
- Accepted materials.
- Location.
- Contact information.
- Website or social media link.
- Additional notes.
- Verification status.

Use two verification labels:

- Verified
- Not yet verified

### Initial organisation data

Add only this initial listing:

Name: Doko Recyclers
Location: Sanothimi, Bhaktapur
Accepted materials: E-waste
Contact: Not provided
Website: Not provided
Verification: Not yet verified
Note: "Confirm accepted items and contact before visiting."

Treat these details as user-provided, unverified prototype data. Do not imply that the location or accepted materials have been independently confirmed.

Never invent:
- Organisations.
- Addresses.
- Telephone numbers.
- Websites.
- Collection services.
- Accepted materials.

If a category has no checked listing, explicitly state that no checked listing is currently available.

---

## 7. POINTS AND ENVIRONMENTAL CHALLENGES

Use localStorage to maintain progress without requiring user accounts.

### Points

Award:
- +10 points for viewing disposal advice after an image identification.
- Award only once per distinct image.
- Maximum five image-related awards per local calendar day.

Use a reliable image fingerprint or equivalent method to detect repeated uploads. Do not award points repeatedly for refreshing the same result.

### Challenges

Create two challenges:

**Challenge 1: Waste Sorting Starter**
- Duration: 5 days.
- One simple waste-related task per day.

**Challenge 2: Less Waste**
- Duration: 10 days.
- One simple waste-reduction task per day.

For both:
- One self-reported check-in per calendar day.
- +5 points per valid daily check-in.
- +25 bonus points on completion.
- Do not allow duplicate check-ins.
- Clearly display the current day and challenge progress.

### Dashboard elements

Display:
- Total points.
- Challenge progress bars.
- Recent activity.
- Earned badges.
- Reset progress button.

Badges:
- First Upload
- 5 Items Sorted
- 5-Day Finisher
- 10-Day Finisher

Make sure the bonus is awarded only once when a challenge is completed.

The reset button must request confirmation before clearing progress.

Do not claim that points represent measured carbon savings or actual environmental impact.

---

## 8. LEARN — CLIMATE FACTS AND ENVIRONMENTAL AWARENESS

Create a Learn page with:

### Climate Corner

Include:
- Rotating "Did You Know?" facts.
- Nepal-focused environmental information.
- Global environmental information.
- Simple explanations.
- Practical environmental actions.

### Approved initial fact collection

Use only these three facts initially:

1. Recycling aluminium uses about 95% less energy than producing new aluminium. Source: International Aluminium Institute.
2. Glass can be recycled repeatedly without losing its quality. Source: established glass recycling industry information.
3. Batteries and electronic devices can contain hazardous substances and should not be disposed of carelessly with ordinary household waste. Source: credible environmental

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/fb9e68db-6b51-4faf-aa5a-8c0242e097c6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
