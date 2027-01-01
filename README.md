# StoreManager

A Shopify embedded app for managing **store announcements** and **FAQs** from Shopify Admin, and publishing them to the storefront through a Theme App Extension.

Built with React Router 7, TypeScript, Prisma and SQLite as part of a software development internship.

## Contents

- [Project overview](#project-overview)
- [Architecture at a glance](#architecture-at-a-glance)
- [Features](#features)
- [Screenshots](#screenshots)
- [How it works](#how-it-works)
- [Data model](#data-model)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Using the app](#using-the-app)
- [Security and data handling](#security-and-data-handling)
- [Testing](#testing)
- [Possible future enhancements](#possible-future-enhancements)

## Project overview

StoreManager gives merchants one place to create, edit, delete and publish two types of storefront content:

- **Announcements**, shown in a scrolling bar on the home page.
- **FAQs**, shown as an expandable accordion.

Each entry is either a **Draft** or **Published**, and announcements can also be **Scheduled** to publish later. Only published entries whose time has arrived are sent to the storefront.

## Architecture at a glance

| Layer                    | Technology                  | Responsibility                                             |
| ------------------------ | --------------------------- | ---------------------------------------------------------- |
| Admin UI                 | React                       | Builds the embedded management interface                   |
| Language                 | TypeScript                  | Adds static typing and maintainability                     |
| Routing & server handling | React Router 7             | Handles routes, loaders, actions and form submissions      |
| Shopify integration      | Shopify App Bridge          | Connects the application with Shopify Admin                |
| UI components            | Shopify UI Web Components   | Provides Shopify-styled interface elements                 |
| Backend logic            | React Router server modules | Handles business logic, validation and requests            |
| ORM                      | Prisma                      | Communicates with the database                             |
| Database                 | SQLite                      | Stores announcements, FAQs and authentication sessions     |
| Storefront templates     | Liquid                      | Renders storefront extension interfaces                    |
| Storefront behaviour     | JavaScript                  | Fetches and displays dynamic content                       |
| Storefront styling       | CSS                         | Styles the announcement bar and FAQ accordion              |
| Storefront communication | Shopify App Proxy           | Connects storefront requests to the application backend    |
| Development              | Shopify CLI                 | Runs and manages the local Shopify development environment |

![StoreManager Architecture](docs/diagrams/architecture-overview.png)

## Features

### Content management

- Create, view, edit and delete announcements and FAQs.
- Save each entry as Draft or Published.
- Schedule an announcement to publish at a future date and time.
- Confirm in a dialog before anything is deleted.
- Reorder announcements by priority, using the drag handle or the up and down arrows.
- List FAQs with the most recently updated first.

### Scheduled announcements

- Choose **Schedule for later**, then pick a date and a time.
- Select **Choose time** to pick the hour and minute, or type the time in 24-hour format, such as `18:30`.
- When the date is today, the picker lists only times that are still ahead in the store's timezone.
- Times are read in the store's timezone, taken from Shopify, and saved as UTC.
- The admin list shows the entry as **Scheduled** until that time, then as **Published**.
- No background job is needed: the storefront query leaves out entries whose time has not arrived. A page that is already open shows a new announcement after a refresh.
- Saving as Draft or Publish now removes the schedule.

FAQs cannot be scheduled.

### Validation

Every submission is validated on the server. Leading and trailing spaces are trimmed first.

| Field              | Rule                             |
| ------------------ | -------------------------------- |
| Title / Question   | Required, up to 150 characters   |
| Content / Answer   | Required, up to 5,000 characters |
| Publication status | Draft or Published; announcements can also be Scheduled |
| Publish date and time | Required when scheduling, and must be in the future |
| Entry type         | `announcement` or `faq`          |

If validation fails, errors appear with their fields and the typed values are kept.

### Storefront

- **Announcement bar:** rotates through all live announcements in a continuous scroll. It pauses on hover or with its pause button, stays still for visitors who prefer reduced motion, and appears on the home page only. Announcements appear in the priority order set in the admin.
- **FAQ accordion:** each question expands to show its answer. It has loading, empty and error states, with a retry button.

## Screenshots

### Admin: Announcement Management

![Announcement Management](docs/screenshots/admin-announcements.png)

### Admin: FAQ Management

![FAQ Management](docs/screenshots/admin-faqs.png)

### Storefront: Announcement Marquee

![Storefront Announcement](docs/screenshots/storefront-announcement.png)

### Storefront: FAQ Page

![Storefront FAQ](docs/screenshots/storefront-faq.png)

## How it works

<!-- SCREENSHOT: Architecture
![StoreManager architecture](docs/screenshots/architecture.png)
-->

The React admin interface and the Liquid storefront are separate. They share only the backend and its database.

### Admin requests

Announcements and FAQs use the same components and server logic. Each route supplies its entry type and wording.

```text
app.announcements.tsx ─┐                    ┌─ EntryForm   (create and edit)
                       ├─ EntryPage (UI) ───┤
app.faqs.tsx ──────────┘                    └─ EntryList   (list and delete dialog)

route loader / action → entry-actions.server.ts → entry.server.ts → Prisma → SQLite
```

- **Viewing:** the route `loader` authenticates the admin and fetches that shop's entries. The announcements loader also fetches the store's timezone. The page reads them with `useLoaderData()`.
- **Creating and editing:** a React Router `<Form>` posts to the route `action`, which validates the input and writes to the database. Editing is selected with `?edit=<id>`.
- **Deleting:** the confirmation dialog submits `intent=delete` with the entry ID. The server checks that the entry belongs to the shop and matches the page's type.
- **Reordering:** dropping an announcement or using an arrow submits `intent=reorder` with the IDs in their new order. The server checks that they match the shop's announcements, then saves the positions in one transaction.
- **Refreshing:** after a successful change the action redirects, and React Router reloads the list.

### Storefront requests

The storefront never accesses the database directly. It requests JSON through the Shopify App Proxy.

![Storefront Request Flow](docs/diagrams/storefront-request-flow.png)

| Storefront path                    | App route                       | Returns                    |
| ---------------------------------- | ------------------------------- | -------------------------- |
| `/apps/store-manager/announcements` | `storefront.announcements.ts` | Published announcements    |
| `/apps/store-manager/faqs`          | `storefront.faqs.ts`          | Published FAQs             |
| `/apps/store-manager`               | `storefront.ts`               | App Proxy connection check |

Both content endpoints return `[{ "id", "title", "content" }]` with `Cache-Control: no-store`. The scripts are inline in the Liquid blocks and insert content with `textContent`, so it is never interpreted as HTML.

## Data model

Announcements and FAQs share one `Entry` table, distinguished by `type`.

| Field                    | Announcement              | FAQ                |
| ------------------------ | ------------------------- | ------------------ |
| `id`                     | Unique ID                 | Unique ID          |
| `shop`                   | Owning store domain       | Owning store domain |
| `type`                   | `announcement`            | `faq`              |
| `title`                  | Announcement heading      | Question           |
| `content`                | Announcement message      | Answer             |
| `published`              | Publication status        | Publication status |
| `scheduledAt`            | Publish time (optional)   | Always empty       |
| `position`               | Priority (lower shows first) | Stored, not yet used |
| `createdAt`, `updatedAt` | Timestamps                | Timestamps         |

Indexes on `shop` and `(shop, type)` support the store-specific queries.

A second model, `Session`, stores Shopify authentication sessions for the app. It does not represent storefront customers.

## Project structure

```text
store-manager/
├── app/
│   ├── components/
│   │   ├── EntryPage.tsx              # Shared page layout
│   │   ├── EntryForm.tsx              # Create and edit form
│   │   ├── EntryList.tsx              # Entry list and delete dialog
│   │   └── TimeField.tsx              # Time input with hour and minute picker
│   ├── models/
│   │   ├── entry.server.ts            # Database queries
│   │   └── entry-actions.server.ts    # Shared loader and action logic
│   ├── utils/
│   │   ├── entry-validation.server.ts # Input validation
│   │   ├── datetime.server.ts         # Store timezone to UTC conversion
│   │   └── schedule.ts                # Scheduling helpers for the UI
│   ├── routes/
│   │   ├── app.tsx                    # Embedded app layout and navigation
│   │   ├── app._index.tsx             # Home page
│   │   ├── app.announcements.tsx      # Announcement management
│   │   ├── app.faqs.tsx               # FAQ management
│   │   ├── storefront.announcements.ts
│   │   ├── storefront.faqs.ts
│   │   └── storefront.ts
│   ├── db.server.ts                   # Prisma client
│   └── shopify.server.ts              # Shopify app and session setup
├── extensions/storemanager-theme/
│   ├── assets/storemanager.css        # Storefront styling
│   ├── blocks/
│   │   ├── announcement-bar.liquid    # Announcement markup and script
│   │   └── faq-section.liquid         # FAQ markup and script
│   └── shopify.extension.toml
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── shopify.app.no-webhooks.toml       # Development config with App Proxy
├── shopify.web.toml                   # Commands run by Shopify CLI
└── package.json
```

The repository also contains files from the Shopify app template, including authentication routes, webhook handlers and a sample star rating block.

## Getting started

### Prerequisites

- Node.js `^22.20.0` or `>=24.5.0`, with npm
- [Shopify CLI](https://shopify.dev/docs/apps/tools/cli)
- A Shopify Partner account and a development store

### Install

```bash
git clone https://github.com/wsujal/StoreManager.git
cd StoreManager
npm ci
```

### Configure

The committed TOML files are linked to the author's Shopify app. To run your own copy, link a new one:

```bash
shopify app config link
```

Then make sure the generated TOML file contains:

```toml
[access_scopes]
scopes = "write_products,write_app_proxy"

[app_proxy]
url = "/storefront"
prefix = "apps"
subpath = "store-manager"
```

> `shopify.app.toml` in this repository has no App Proxy section. Use a configuration that has one, or the storefront requests will not work.

Shopify CLI supplies the app's environment variables during development. For other environments, the code reads `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES` and, optionally, `SHOP_CUSTOM_DOMAIN`. Never commit their values.

### Run

```bash
shopify app dev --config shopify.app.no-webhooks.toml
```

Replace the file name with your own configuration if you linked a new app. Shopify CLI runs `prisma generate` and `prisma migrate deploy` automatically, creating `prisma/dev.sqlite`.

To use your own tunnel, such as ngrok, forward it to the local port and add:

```bash
--tunnel-url=https://YOUR-TUNNEL-URL:PORT
```

### Add the blocks to your theme

In the theme editor, open the app blocks under **Apps** and add:

- **StoreManager Announcement** on the home page.
- **StoreManager FAQ Section** on the page where FAQs should appear.

Save the theme.

## Using the app

1. Open StoreManager in Shopify Admin and choose **Announcements** or **FAQs**.
2. Fill in the form, choose a publication status, and select **Create**. To publish an announcement later, choose **Schedule for later** and set the date and time. You can pick the time with **Choose time** or type it.
3. Select **Edit** to change an entry, then **Save changes**.
4. Select **Delete** and confirm to remove it.
5. Drag an announcement by its handle, or use the arrows, to change its priority.
6. Refresh the storefront to see published changes.

## Security and data handling

- Admin loaders and actions authenticate with `authenticate.admin`.
- Storefront routes verify App Proxy requests with `authenticate.public.appProxy` and reject requests without a session.
- Database queries are scoped to the authenticated shop.
- Input is validated on the server.
- Database and authentication code lives in `.server` modules, kept out of the browser bundle.
- `.env` files and the SQLite database are excluded from Git. The database holds access tokens, so do not share it.

## Testing

Static checks:

```bash
npm run typecheck
npm run lint
npm run build
```

Manually tested on a Shopify development store:

- Announcement and FAQ create, read, update and delete
- Storefront announcement display, including scrolling with multiple entries
- FAQ accordion and answer expansion
- Scheduling an announcement to publish later
- Picking a scheduled time with the time picker
- Reordering announcements by dragging and with the arrows

The project has no automated test suite. To check publication filtering, save an entry as Draft, refresh the storefront and confirm it does not appear, then publish it and refresh again.

## Possible future enhancements

These are ideas and are **not** currently implemented:

- End dates, so announcements can expire automatically
- Theme editor settings for announcement colours and scroll speed
- Custom ordering of FAQs
- Search, filtering and pagination in the admin lists
- Automated tests
