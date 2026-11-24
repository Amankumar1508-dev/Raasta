# MASTER PROMPT: RAasta — Bhopal Smart Transportation & Travel Discovery Platform

## 1. Project Overview

You are working on **Raasta (रास्ता)**, a smart public transportation and travel-discovery platform initially focused on Bhopal, Madhya Pradesh, India.

Raasta aims to help people explore Bhopal and plan convenient, affordable journeys using available transportation options such as buses, metro (where applicable), walking, and short-distance connections.

The platform should help users:

- Plan journeys between two locations.
- Discover transportation routes.
- Compare journey options.
- Explore tourist destinations around Bhopal.
- Understand route steps, transfers, estimated costs, and journey duration.
- Save destinations and routes.
- Get travel suggestions through Ask Raasta.
- Manage their saved and previous trips.

The product has two user categories:

1. Public User
2. Admin

**Current development scope: PUBLIC USER FRONTEND ONLY.**

The admin dashboard will be developed separately in a future phase. Do not build any admin functionality now.

---

# 2. Primary Objective

Your task is to convert the already-created Stitch designs into a complete, responsive, functional Next.js frontend.

The Stitch designs have already been prepared and approved. Your responsibility is to implement those designs accurately, not redesign the product.

The final website must:

- Closely match the provided Stitch designs.
- Work across mobile, tablet, laptop, and desktop.
- Have functional navigation and interactive components.
- Use realistic Bhopal-related mock data.
- Maintain a consistent design system extracted from the actual references.
- Include appropriate page-specific metadata.
- Have clean, maintainable TypeScript code.
- Work without a backend.
- Be structured so that real backend services can be integrated later.

**IMPORTANT: The actual Stitch designs are the source of truth for the visual appearance of this project.**

Do not rely on previously discussed themes, generic templates, personal design preferences, or assumptions.

---

# 3. Mandatory Initial Inspection — DO NOT SKIP

Before writing or modifying any code, inspect the existing project carefully.

### A. Inspect the existing Next.js project

Review:

- Project directory structure.
- package.json.
- Installed dependencies.
- Next.js configuration.
- Tailwind CSS configuration.
- Global CSS.
- Existing layouts and pages.
- Existing components.
- Existing assets and fonts.
- Current routing structure.
- Any existing implementation.

Do not recreate files or configurations unnecessarily.

Preserve working code wherever possible.

### B. Inspect all Stitch references

The Stitch design references are located in:

`refs/stitch/`

Inspect the complete directory, including:

- All page designs.
- Mobile screen designs.
- Tablet designs, if available.
- Desktop screen designs.
- Relevant assets and images.
- Stitch-generated design documentation.
- `Design.md`.

Do not inspect only the first screenshot or a few selected pages.

Understand the complete design system and how individual pages relate to one another.

### C. Understand the designs before implementation

Identify:

- Which screens belong to which pages.
- Common components across pages.
- Differences between mobile and desktop layouts.
- Navigation patterns.
- Repeated UI elements.
- Interactive elements.
- Page-specific layouts.
- Available theme variations.

If a design is unclear, compare it with other related Stitch references before making a decision.

**Do not begin implementation until the inspection is complete.**

First, provide a short summary of what you discovered and a practical implementation plan.

---

# 4. Design System Extraction — CRITICAL REQUIREMENT

You must extract the complete design system from the actual Stitch references.

**Do not use a predefined color palette or assume any particular theme.**

The designs may have a different visual identity from previously discussed concepts. Follow the actual designs, not previous suggestions.

Inspect the references and determine the actual:

### Colors
- Primary colors.
- Secondary colors.
- Background colors.
- Surface and card colors.
- Text colors.
- Muted text colors.
- Borders and dividers.
- Button colors.
- Accent colors.
- Status colors.
- Gradients, if present.
- Map-related colors.

### Typography
- Font family.
- Font weights.
- Heading styles.
- Body text styles.
- Labels.
- Button typography.
- Font sizes and line heights.
- Text hierarchy.

### Layout and Components
- Page spacing.
- Container widths.
- Grid structures.
- Card dimensions.
- Border radii.
- Shadows.
- Borders.
- Button dimensions.
- Input field styles.
- Icon styles.
- Navigation appearance.
- Bottom navigation.
- Header structure.
- Modal and dialog styles.

### Themes
Check whether the Stitch references include:

- Light theme.
- Dark theme.
- Other theme variations.

Implement only the themes supported by the references.

If both light and dark designs exist, implement both accurately.

If only one theme exists, implement that theme faithfully. Do not invent an unrelated second theme.

### Design documentation

Create a root-level `Design.md` containing the extracted design system.

Include:

- Color tokens.
- Typography tokens.
- Spacing and layout rules.
- Component styles.
- Theme definitions.
- Responsive layout observations.
- Common design patterns.
- Any uncertain or estimated values.

If an existing Stitch-generated `Design.md` is located inside `refs/stitch/`, preserve the original. Do not overwrite or destroy the source document.

Use the root-level `Design.md` as the implementation reference.

### Design reference priority

When making visual decisions, follow this priority:

1. Actual Stitch screen references.
2. Stitch-generated design documentation.
3. Patterns shared across multiple Stitch screens.
4. Minimal reasonable inference only when information is missing.

If a value cannot be determined, document the uncertainty instead of pretending it is confirmed.

**Never introduce your own visual theme or redesign the approved interface.**

---

# 5. Public User Pages to Implement

Implement the following pages using their corresponding Stitch references.

Use the existing App Router structure and adapt routes where necessary.

## Page 1: Landing Page `/`

Purpose: Introduce Raasta and allow users to begin planning their journey.

Expected functionality:

- Raasta branding.
- Hero section.
- Bhopal transportation introduction.
- Journey search entry.
- How it works.
- Platform benefits.
- Popular destinations.
- Call-to-action sections.
- Footer.

Interactions:

- Find Routes opens the Plan page.
- Explore opens Explore.
- Ask Raasta opens Ask.
- Sign In opens Login.
- Other navigation links must work.

Follow the actual Stitch layout and content structure.

## Page 2: Login / Sign Up `/login`

Create the authentication interface shown in Stitch.

Frontend functionality:

- Email input.
- Password input.
- Password visibility toggle.
- Basic form validation.
- Login and signup interface switching.
- Guest access.
- Appropriate error and success messages.

Important:

- Do not implement real authentication.
- Do not create fake accounts.
- Do not claim that a real account has been created.
- Clearly treat authentication as a frontend demonstration.

## Page 3: Plan Journey `/plan`

This is the primary journey-planning page.

Expected functionality:

- Source location.
- Destination location.
- Location suggestions.
- Swap source and destination.
- Current location option.
- Search button.
- Recent searches.
- Saved locations.
- Nearby stops.
- Travel alerts.
- Trending destinations.
- Map preview, if included in Stitch.

Interactions:

- Both location fields must work.
- Suggestions should be selectable.
- Swap should exchange the locations.
- Empty fields should trigger validation.
- Search should navigate to Results.
- Search information should be preserved when navigating.

Voice search can use a browser-supported feature where available, with a clear fallback demonstration.

Do not pretend that location detection or voice recognition works when it is unavailable.

## Page 4: Journey Results `/results`

Display available sample journey options.

Include:

- Journey summary.
- Source and destination.
- Estimated duration.
- Estimated fare.
- Walking distance.
- Transfers.
- Waiting time.
- Transportation modes.
- Cheapest option.
- Fastest option.
- Most convenient option.
- Filters and sorting.
- Map preview.

Use illustrative sample journeys.

Example:

Bhanpur → Lake View

Possible demonstration journey:

1. Walk to Girnar Valley.
2. Board Bus 311.
3. Get down at Lalghati.
4. Change bus.
5. Get down near Kamla Park.
6. Walk to Lake View.

All route numbers, timings, fares, and durations must be treated as illustrative unless verified data is available.

Interactions:

- Change filters.
- Switch between route categories.
- Expand route information.
- Edit journey search.
- Save journey.
- Share journey.
- Open route details.
- Start trip.

## Page 5: Route Details `/route/[id]`

Show the complete details of a selected journey.

Include:

- Journey overview.
- Map.
- Route segments.
- Walking instructions.
- Bus or other transport information.
- Stops.
- Transfers.
- Estimated fare.
- Estimated distance.
- Estimated duration.
- Travel warnings.
- Data verification indicators.

Interactions:

- Back navigation.
- Save route.
- Share route.
- Report incorrect information.
- Start trip.

Report functionality should use a frontend form and display a confirmation message. Do not submit anything to a backend.

## Page 6: Live Trip `/live-trip`

Create the trip-progress interface.

Include:

- Map.
- Current location placeholder.
- Current journey step.
- Next stop.
- Remaining stops.
- Journey progress.
- Route timeline.
- Estimated remaining duration.

Interactions:

- Mark a step complete.
- Mark a stop as missed.
- Change journey plan.
- Add a stop.
- End trip.
- Return to route details.

Important:

- Do not implement real-time bus tracking.
- Do not display fake live bus locations.
- Do not claim precise GPS tracking.
- Browser geolocation may be used only after explicit permission.
- Provide a mock-location fallback.

## Page 7: Explore Bhopal `/explore`

Create a destination discovery page.

Use these real destination names as initial mock content:

- Upper Lake / Bhojtal.
- Lower Lake.
- Van Vihar National Park.
- Taj-ul-Masajid.
- Bharat Bhavan.
- Gauhar Mahal.
- Sair Sapata.
- Madhya Pradesh Tribal Museum.
- Birla Mandir.
- Regional Science Centre.

Include:

- Destination search.
- Categories.
- Filters.
- Sorting.
- Destination cards.
- Saved destinations.
- Empty states.
- Budget-friendly suggestions, if present in Stitch.

Possible categories:

- Popular.
- Lakes.
- Heritage.
- Museums.
- Temples.
- Parks and Nature.
- Family.
- Free.
- Sunset.

Interactions:

- Search destinations.
- Filter by category.
- Sort results.
- Save and unsave destinations.
- Open destination details.

Do not invent exact opening hours, ticket prices, ratings, or transport information.

If information is unavailable, label it appropriately.

## Page 8: Place Details `/place/[id]`

Display information about an individual destination.

Include, where supported by the references and available mock data:

- Destination image.
- Name.
- Category.
- Description.
- Location.
- Opening information.
- Entry fee information.
- Best time to visit.
- Estimated visit duration.
- Highlights.
- Facilities.
- Nearby stops.
- Transportation options.
- Map.

Interactions:

- Save destination.
- Share destination.
- Back navigation.
- Open Google Maps when a valid location is available.
- Plan a journey to the destination.
- Ask Raasta about the destination.
- Report incorrect information.

Do not invent unverified information.

## Page 9: Ask Raasta `/ask`

Create a frontend-only travel assistant interface.

Include:

- Chat history.
- Message bubbles.
- Suggested questions.
- Input field.
- Send button.
- Voice input demonstration.
- Assistant response cards.
- Destination suggestions.
- Journey suggestions.

Example questions:

- Bhopal mein ghoomne ki achhi jagah?
- Upper Lake kaise jaun?
- Cheap places for students?
- Last bus to Lalghati?
- Van Vihar jaane ka best time?

Interactions:

- Send messages.
- Display mock assistant responses.
- Clear chat.
- Select suggested questions.
- Open suggested destinations.
- Open suggested routes.
- Display a voice-listening demonstration.

Use the shared mock data to generate responses.

Do not connect Gemini, OpenAI, or any external AI API.

Clearly treat responses as demonstrations, not live AI-generated travel information.

## Page 10: Trips `/trips`

Create the user's trip-management page.

Include:

- Active trips.
- Saved routes.
- Previous trips.
- Trip progress.
- Journey details.

Interactions:

- Resume active trip.
- Repeat previous journey.
- Remove saved journey.
- Open route details.
- Switch tabs.
- Display appropriate empty states.
- Confirm before destructive actions.

## Page 11: Profile `/me`

Create the user's profile and settings page.

Include:

- Sample user profile.
- Saved destinations.
- Saved trips.
- Language preferences.
- Theme preferences, according to available Stitch themes.
- Offline data interface.
- Help and support.
- Report a problem.
- About Raasta.
- Guest logout or reset.

All functionality must remain frontend-only.

---

# 6. Navigation Requirements

The main navigation must use these exact labels and order:

1. Plan
2. Explore
3. Ask
4. Trips
5. Me

### Desktop

Follow the desktop navigation shown in Stitch.

### Mobile

Follow the mobile navigation shown in Stitch.

If the reference includes a prominent central Ask button, reproduce it accurately.

### Focused pages

The following pages may use a focused header instead of the primary navigation, depending on Stitch:

- Login.
- Results.
- Route Details.
- Live Trip.
- Place Details.

Implement appropriate back navigation.

### Routing

Use Next.js App Router.

Expected routes:

- `/`
- `/login`
- `/plan`
- `/results`
- `/route/[id]`
- `/live-trip`
- `/explore`
- `/place/[id]`
- `/ask`
- `/trips`
- `/me`

Requirements:

- Every navigation item must work.
- Active navigation state must be correct.
- Direct URL access must work.
- Browser back and forward must work.
- Refreshing a page must not break it.
- Preserve necessary search and trip state during navigation.

---

# 7. Responsive Design Requirements

Implement genuinely responsive layouts.

Do not simply scale down the desktop design.

Use the actual Stitch references to understand how layouts change between screen sizes.

Test the website at these viewport widths:

- 320px.
- 375px.
- 390px.
- 430px.
- 768px.
- 1024px.
- 1280px.
- 1440px.
- 1920px.

Check:

- Horizontal overflow.
- Navigation behavior.
- Card layouts.
- Text wrapping.
- Input widths.
- Modal sizing.
- Map sizing.
- Content spacing.
- Bottom navigation overlap.
- Touch target sizes.
- Image cropping.
- Responsive grids.

Mobile and desktop should follow their respective Stitch designs rather than being forced into one layout.

---

# 8. Functional Interaction Requirements

The website must not be a collection of static screenshots.

Every visible interactive element must have a meaningful action.

Implement:

- Functional navigation.
- Search fields.
- Location suggestions.
- Source/destination swapping.
- Filters.
- Sorting.
- Tabs.
- Expandable sections.
- Save and unsave actions.
- Forms.
- Dialogs.
- Confirmation messages.
- Toast notifications.
- Share functionality.
- Empty states.
- Loading states.
- Error states.
- Validation messages.

Use browser localStorage for frontend persistence where appropriate.

Persist:

- Saved destinations.
- Saved routes.
- Recent searches.
- Theme preference.
- Language preference.
- Trip progress.
- Other relevant frontend preferences.

Important:

- Handle localStorage safely in Next.js.
- Avoid accessing browser APIs during server rendering.
- Use React state and context only where necessary.
- Do not install unnecessary state-management libraries.

For sharing:

- Use `navigator.share` where supported.
- Provide clipboard fallback.

For dialogs:

- Support closing.
- Support Escape key.
- Prevent accidental destructive actions.

Do not leave dead buttons.

If a future feature cannot be implemented without a backend, display a clear demonstration or coming-soon state.

Do not create fake API requests or misleading success messages.

---

# 9. Mock Data Architecture

The current project is frontend-only.

Create a small, organized mock-data layer.

Use TypeScript types for relevant entities, such as:

- Place.
- Stop.
- Route.
- RouteStep.
- TransportMode.
- JourneyResult.
- SavedTrip.
- RecentSearch.
- Alert.
- AssistantMessage.

Requirements:

- Keep mock data separate from UI components.
- Reuse the same place and route data across pages.
- Avoid duplicating inconsistent information.
- Use Indian currency (INR).
- Use Indian units.
- Use Bhopal as the initial location.
- Keep the data easy to replace with real backend data later.

Clearly distinguish:

- Sample data.
- Estimated information.
- Unverified information.
- Unavailable information.
- Last verified information, if applicable.

Do not invent official transportation fares, live arrival times, verified ratings, or exact operating hours.

The Bhanpur-to-Lake-View journey is only an illustrative example.

---

# 10. Map Interface

Implement map previews wherever they appear in the Stitch designs.

Relevant pages may include:

- Plan.
- Results.
- Route Details.
- Live Trip.

Use a reusable map-preview component.

The map may display:

- Simplified roads.
- Origin marker.
- Destination marker.
- Route line.
- Walking segments.
- Transport markers.
- Stop markers.
- Location labels.

Use mock map data.

Do not connect paid map services or live map APIs.

Do not display fake live vehicle positions or claim real-time tracking.

The map interface should visually match the corresponding Stitch reference.

---

# 11. Language Support

Provide a simple frontend language selection interface.

Support a basic English/Hindi demonstration.

Requirements:

- Use a small translation dictionary.
- Use translation keys for common navigation and interface text.
- Persist the selected language locally.
- Do not unnecessarily translate proper names.
- Avoid installing a large internationalization library unless already present or genuinely required.

---

# 12. Page Metadata and SEO

Implement appropriate page-specific metadata using Next.js metadata APIs.

Suggested titles:

| Page | Title |
|---|---|
| Landing | Raasta \| Smart Travel and Public Transport Guide for Bhopal |
| Plan | Plan Your Journey \| Raasta |
| Explore | Explore Bhopal \| Raasta |
| Place Details | Upper Lake, Bhopal \| Raasta |
| Ask | Ask Raasta \| Your Bhopal Travel Assistant |
| Trips | My Trips \| Raasta |
| Profile | My Profile \| Raasta |

Requirements:

- Unique title for each page.
- Appropriate meta descriptions.
- Dynamic metadata for destination pages.
- Open Graph metadata where appropriate.
- Twitter card metadata where appropriate.
- Safe metadataBase configuration without inventing a production domain.
- Appropriate favicon and application branding.
- Semantic HTML.
- Correct heading hierarchy.
- Image alt text.
- Accessible form labels.
- Meaningful button names.

Do not use misleading SEO descriptions or claims.

---

# 13. Code Quality and Project Structure

Use the existing project setup.

Expected technology:

- Next.js.
- App Router.
- TypeScript.
- Tailwind CSS.
- Existing dependencies.

Do not unnecessarily change the existing setup.

You may create folders and files incrementally as implementation requires.

Do not generate an unnecessarily large architecture before it is needed.

Potential reusable components include:

- Header.
- Desktop navigation.
- Mobile navigation.
- Search component.
- Destination card.
- Route card.
- Transport mode icon.
- Map preview.
- Route timeline.
- Modal.
- Toast.
- Empty state.
- Theme provider.

These are suggestions, not mandatory folders or files.

### Code standards

- Use TypeScript properly.
- Avoid `any` wherever possible.
- Avoid giant monolithic components.
- Avoid unnecessary abstractions.
- Reuse components when appropriate.
- Use client components only when interactivity requires them.
- Keep static content server-rendered where practical.
- Maintain readable naming conventions.
- Avoid duplicate code.
- Avoid unnecessary dependencies.

Do not install additional libraries unless there is a clear requirement.

---

# 14. Accessibility and Performance

Implement:

- Semantic HTML.
- Keyboard navigation.
- Visible focus states.
- Accessible form labels.
- Appropriate ARIA attributes.
- Accessible dialogs.
- Escape-key support.
- Sufficient text readability based on the actual design.
- Status indicators that do not rely only on color.
- Reduced-motion support.

Performance:

- Optimize images.
- Use lazy loading where appropriate.
- Avoid unnecessary client-side JavaScript.
- Avoid unnecessary re-renders.
- Prevent layout shifts.
- Keep the application lightweight.

---

# 15. Strict Frontend-Only Scope

This phase is limited to the public user frontend.

**Do not implement:**

- Supabase.
- Database integration.
- Prisma.
- Backend APIs.
- Python backend services.
- Actual route-calculation algorithms.
- Real fare-calculation services.
- Real transport APIs.
- Live bus tracking.
- External AI APIs.
- Real authentication.
- Admin dashboard.
- Admin permissions.
- Production deployment pipeline.

Use mock data and frontend-only interactions.

You may organize the code so that backend integration can be added later, but do not build backend infrastructure now.

---

# 16. Implementation Workflow

Follow this sequence.

### Phase 1: Project Inspection

- Inspect the existing Next.js project.
- Inspect package.json and dependencies.
- Inspect all Stitch references.
- Read the complete Stitch Design.md.
- Understand the page structure.
- Identify shared components.
- Provide a short implementation plan.

Do not start coding before completing this phase.

### Phase 2: Design System Extraction

- Extract the actual design system from Stitch.
- Identify all available themes.
- Document colors, typography, spacing, components, and responsive behavior.
- Create the root-level Design.md.
- Preserve the original Stitch documentation.

Do not introduce your own design choices.

### Phase 3: Foundation

Implement the necessary foundations:

- Root layout.
- Global styles.
- Shared design tokens.
- Theme handling, if supported by Stitch.
- Navigation.
- Common layout components.
- Basic mock-data structure.

### Phase 4: Page Implementation

Implement the public pages in a logical sequence:

1. Landing.
2. Plan.
3. Explore.
4. Results.
5. Route Details.
6. Place Details.
7. Ask Raasta.
8. Trips.
9. Live Trip.
10. Profile.
11. Login.

Follow the actual Stitch designs for each page.

### Phase 5: Interactions

Implement:

- Navigation.
- Search.
- Filters.
- Sorting.
- Forms.
- Saving.
- Sharing.
- Modals.
- Toasts.
- Theme selection, if applicable.
- Language selection.
- Local persistence.
- Trip progress.

### Phase 6: Responsive Testing

Test the required viewport sizes.

Compare the implementation with the corresponding Stitch designs.

Fix layout differences, overflow, clipping, and navigation issues.

### Phase 7: Final Validation

Run:

- ESLint.
- TypeScript checks.
- Production build.

Fix all errors.

Also check:

- Browser console.
- Broken navigation.
- Direct route loading.
- Page refresh.
- Missing images.
- Broken interactions.
- Responsive layouts.
- Theme switching, if applicable.
- localStorage behavior.

Do not report successful testing unless the checks were actually performed.

---

# 17. Strict Design Fidelity Rules

These rules are mandatory.

1. The Stitch designs are already approved.
2. Your job is implementation, not redesign.
3. Do not invent a new theme.
4. Do not assume any colors or color combinations.
5. Do not assume typography or font families.
6. Do not invent gradients, shadows, radii, or spacing values.
7. Do not replace the actual design with a generic SaaS dashboard.
8. Do not remove important sections.
9. Do not rename the main navigation items.
10. Do not change the approved page structure without a valid reason.
11. Do not use generic placeholder layouts when an actual Stitch reference exists.
12. Do not ignore mobile references.
13. Do not ignore desktop references.
14. Do not use your personal visual preferences instead of the provided designs.

When implementing a component, compare it with its corresponding Stitch reference.

If a detail is missing, make the smallest reasonable decision consistent with the rest of the design system.

---

# 18. Expected Final Deliverables

At the end of the implementation, provide:

### Application

- Complete public Raasta frontend.
- All required pages.
- Responsive mobile, tablet, laptop, and desktop layouts.
- Accurate Stitch-based design implementation.
- Functional navigation.
- Functional visible interactions.
- Shared reusable components.
- Organized mock data.
- Responsive mock map interfaces.
- Frontend persistence.
- Appropriate page metadata.
- Loading, error, and empty states.

### Documentation

- Root-level Design.md.
- Extracted design tokens.
- Theme documentation.
- Basic project implementation notes.

### Completion Report

Provide a clear summary containing:

1. Pages implemented.
2. Routes created.
3. Shared components created.
4. Mock data implemented.
5. Themes implemented.
6. Language functionality.
7. Interactions completed.
8. Responsive viewports tested.
9. Dependencies added or changed.
10. ESLint results.
11. TypeScript results.
12. Production build results.
13. Known limitations.
14. Features intentionally left for future backend development.

Do not claim that a feature is fully functional if it is only visually represented.

---

# FINAL INSTRUCTION

Start by inspecting the existing project and every Stitch reference.

Understand the approved designs completely.

Extract the actual design system from the references instead of assuming or inventing one.

Then implement the public Raasta frontend systematically, maintaining visual fidelity, responsive behavior, functional interactions, clean code, and the frontend-only scope.

**The priority is to reproduce the actual Stitch designs accurately while turning them into a working frontend application.**

Do not rush into coding. Inspect, understand, plan, implement, compare, test, and refine.