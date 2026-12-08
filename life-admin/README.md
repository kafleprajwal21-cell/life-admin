# Life Admin

Life Admin is a responsive, browser-based personal life-management dashboard. It brings everyday responsibilities—documents, subscriptions, bills, warranties and reminders—into one simple workspace.

This project is built with HTML, CSS and vanilla JavaScript. It does not require a backend, build tools, package installation or an account. Records are saved in the browser using `localStorage`.

## Features

- **Login and registration:** Create local demo accounts and sign in from the same browser.
- **Landing page:** Product introduction, feature overview and call-to-action.
- **Overview dashboard:** Summary cards, upcoming items and an attention center.
- **Document manager:** Add, edit, search, filter and delete document records with expiry dates.
- **Subscription manager:** Track recurring services, renewal dates, billing cycles and amounts.
- **Bills & payments:** Record bills, due dates, amounts and payment status; mark bills as paid or pending.
- **Warranty tracker:** Keep product warranty expiry dates and notes.
- **Reminders:** Create reminders and mark them complete or reopen them.
- **Separate reminder dates:** For dated records, choose an optional reminder date that is different from the due or expiry date.
- **Insights:** View total records, upcoming items, overdue items, completion progress and a category breakdown.
- **Local persistence:** Each demo account has its own records saved in the browser. Data remains available after refreshing the page.
- **Profile settings:** Update your display name, view your email address and log out.
- **Data export:** Download a JSON backup from Settings.
- **Responsive layout:** Desktop sidebar and mobile-friendly navigation.
- **Search and filters:** Find records by name, category or notes and filter by date/status.

## Technologies used

- **HTML5** — semantic page structure and forms.
- **CSS3** — responsive layouts, design system, cards, animations and mobile styling.
- **JavaScript (ES6+)** — application logic, form handling, date calculations, filtering, dashboard summaries and local data storage.
- **Browser LocalStorage** — local persistence.
- **Google Fonts (DM Sans)** — typography, loaded from Google Fonts when internet access is available.

No frameworks or third-party JavaScript libraries are required.

## Project structure

```text
life-admin/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to run the project

### Option 1: Open directly

1. Download or extract the project folder.
2. Open `index.html` in a modern web browser (Chrome, Edge, Firefox or Safari).
3. Click **Open app** on the landing page to enter the dashboard.

### Option 2: Use Visual Studio Code

1. Open the `life-admin` folder in VS Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

There is no `npm install` or build step.

## How to use

1. Create an account or log in.
2. Use the sidebar to navigate between modules.
3. Select **Add new** or a quick action to create a record.
4. Fill in the form and save it.
5. Use search and filters to find records.
6. Edit, delete or update statuses using the actions on each record card.
7. Open **Insights** to view your workspace summary.
8. Open **Settings** to update your profile, export a backup or reset local data.

## Data storage and privacy

- Records are saved in the browser's `localStorage` under the key `lifeAdminData_v1`.
- Demo accounts are stored under `lifeAdminUsers_v1`; each account's records are stored under a separate `lifeAdminData_user_...` key. The active login is remembered under `lifeAdminSession_v1`.
- Data is local to the browser and device. It does not sync between users or devices.
- Clearing browser site data may remove saved records. Use **Settings → Download backup** to export a JSON copy.
- This is an educational front-end project, not a secure document vault. Do not enter passwords, bank details, full identity numbers or upload/store sensitive identity-document scans.

## Limitations

- Login and registration are demonstration-only. Passwords are stored in browser LocalStorage in readable form, so this is not secure authentication.
- There is no cloud database or multi-device synchronization.
- Reminder alerts are shown inside the app; this version does not send email, SMS or push notifications.
- Subscription amounts and payment statuses are manually entered and are not connected to banks or payment providers.
- The dashboard preview on the landing page uses illustrative sample figures.
- The app uses local browser dates for deadline calculations.

## Suggested future improvements

- Add optional recurring subscription calculations.
- Add browser notification permissions for reminders.
- Add calendar view and monthly agenda.
- Add CSV export and import.
- Add encrypted storage or a secure backend for a production version.
- Add charts using Chart.js.
- Add account authentication and cloud synchronization if multi-device use is required.


## Offline-friendly fonts

The project uses system fonts (Arial/Helvetica/sans-serif) and does not load fonts or other assets from external font services.
