# DESIGN.md - Veloce Auto Spa

## 1. Project Overview
**Name:** Veloce Auto Spa
**Description:** A premium, on-demand mobile auto detailing platform. 
**Vibe/Aesthetic:** Sleek, trustworthy, high-end, automotive, modern. The UI should feel like an app for a luxury car brand—clean lines, high contrast, and effortless navigation.

## 2. Design Tokens & Branding

### 2.1 Color Palette
* **Primary (Brand Trust & Backgrounds):** Midnight Blue
    * `primary-900`: #0A1128 (Darkest, for heavy backgrounds)
    * `primary-600`: #1C2D5A (Brand elements, heavy buttons)
    * `primary-100`: #E6EAF5 (Subtle highlights)
* **Secondary (Automotive/Sleek):** Chrome/Silver
    * `secondary-900`: #475569 (Slate - for secondary text)
    * `secondary-200`: #E2E8F0 (Borders, card outlines)
    * `secondary-50`: #F8FAFC (App background)
* **Accent (Conversion/Actions):** Electric Green
    * `accent-500`: #10B981 (Primary CTA buttons, "Book Now", Success states)
    * `accent-600`: #059669 (Hover states for CTAs)
* **Destructive/Error:** * `error-500`: #EF4444 (Cancellations, errors)

### 2.2 Typography
* **Primary Font:** Inter or Geist (Sans-serif, highly legible).
* **Headings (H1-H3):** Semi-bold to Bold (600-700 weight), tight letter spacing (-0.02em).
* **Body Text:** Regular (400 weight), relaxed line height (1.5) for readability.
* **Data/Numbers:** Use tabular figures for financial dashboards and pricing.

### 2.3 Spacing & Geometry
* **Spacing System:** Base-8 grid (8px, 16px, 24px, 32px, etc.).
* **Border Radius:** * `sm`: 4px (Inputs, small buttons)
    * `md`: 8px (Cards, modals, large buttons) - *Default*
    * `full`: 9999px (Avatars, pills)
* **Shadows:** Soft, diffused shadows for cards (`0 4px 6px -1px rgba(0, 0, 0, 0.05)`). Deep, dark shadows for floating action buttons and modals.

---

## 3. Component Library Constraints

### 3.1 Buttons
* **Primary:** Solid `accent-500` background, white text. No border. Smooth hover transition to `accent-600`.
* **Secondary:** Solid white background, `secondary-200` border, `primary-900` text.
* **Ghost/Tertiary:** No background, `primary-600` text, subtle gray background on hover.

### 3.2 Forms & Inputs
* **Style:** Minimalist. White background, `secondary-200` border, `primary-900` text.
* **Focus State:** Ring of `primary-600` (2px width), border color changes to `primary-600`.
* **Labels:** Small, semi-bold, positioned above the input.
* **Interactive Elements:** Date pickers and time slots should use large, easily tappable "pill" style radio buttons for mobile optimization.

### 3.3 Cards
* **Surface:** White (`#FFFFFF`).
* **Border:** 1px solid `secondary-200`.
* **Padding:** 24px internal padding (`p-6`).
* **Hover State (for selectable services):** Slight negative Y-translation (`-translate-y-1`) and a subtle drop shadow to indicate clickability.

---

## 4. Key Page Structures & Layouts

### 4.1 Customer View: The Booking Flow (Multi-Step Wizard)
This is the most critical UI. It should be a contained, centered card on a light background.
* **Header:** Step indicator (e.g., "1. Service > 2. Vehicle > 3. Time > 4. Checkout").
* **Step 1 - Service Selection:** Grid of cards showing packages (e.g., "The Works", "Interior Only"). Cards include price, duration, and bullet points of what's included.
* **Step 2 - Vehicle Type:** Horizontal row of toggle buttons with simple SVG icons for (Coupe, Sedan, SUV, Truck).
* **Step 3 - Date & Time:** Inline calendar view on the left, available time slots (as selectable pills) on the right.
* **Step 4 - Checkout:** Order summary on the right (sticky sidebar). Form on the left for Name, Address, and Credit Card details.

### 4.2 Admin View: Main Dashboard
A full-bleed web app layout.
* **Sidebar (Left):** Dark theme (`primary-900`). Navigation links: Dashboard, Schedule, Clients, Settings.
* **Top Bar:** Search bar, notification bell, Admin avatar.
* **Main Content Area (Light Gray Background):**
    * *Top Row:* 3 KPI Cards (Today's Revenue, Upcoming Jobs, Pending Requests).
    * *Middle Section:* A wide, horizontal Gantt-chart style timeline showing employees and their scheduled jobs for the day.
    * *Bottom Section:* A data table of "Recent Bookings" with columns: Client Name, Service, Time, Status (Colored Badge), Action (View Button).

### 4.3 UI States & Feedback
* **Loading:** Skeleton loaders for dashboard widgets and booking availability. 
* **Empty States:** Friendly illustrations with clear CTAs (e.g., "No upcoming appointments. [Book Now]").
* **Toast Notifications:** Slide-in alerts at the bottom right for "Booking Confirmed" (Green) or "Payment Failed" (Red).

---

## 5. Mobile Responsiveness Directives
* **Navigation:** Convert the Admin sidebar to a bottom tab bar or a hamburger menu on screens < 768px.
* **Booking Flow:** The two-column layout (calendar/time or checkout/summary) MUST stack vertically on mobile. Order summaries should become sticky bottom drawers on mobile devices.
* **Tap Targets:** All buttons, time slots, and list items must have a minimum touch target size of 44x44px.
