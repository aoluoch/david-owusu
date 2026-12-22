 # David Owusu — Official Website

Premium, modern, executive-style personal website for **Dr. David Owusu** —
Christian leader, entrepreneur, mentor, and conference speaker.

Built with **React 19**, **TypeScript**, **Vite**, **Tailwind CSS 4**,
**React Router**, **Supabase** (database + auth + storage), and **lucide-react**.

It includes a full **admin dashboard** at `/admin` for managing every part of
the site — page content, the navbar buttons, events (with detail pages), and a
blog — with a built-in **rich-text editor** for event and article bodies.

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Configure Supabase (see "Backend (Supabase)" below)
cp .env.example .env

# 3. Start the dev server
npm run dev
```

Then visit http://localhost:5173 (public site) and http://localhost:5173/admin
(dashboard).

### Scripts

| Script                   | What it does                                        |
| ------------------------ | --------------------------------------------------- |
| `npm run dev`            | Start Vite dev server                               |
| `npm run build`          | Type-check and produce a production build           |
| `npm run preview`        | Preview the production build                        |
| `npm run lint`           | Lint the project                                    |
| `npm test`               | Run the script tests                                |

---

## Folder Structure

```
davidowusu/
├── public/                     # Static assets
├── src/
│   ├── main.tsx                # React entry
│   ├── App.tsx                 # ContentProvider + RouterProvider
│   ├── index.css               # Tailwind + brand theme
│   │
│   ├── router/
│   │   └── index.tsx           # Route table (uses MainLayout)
│   │
│   ├── layouts/
│   │   └── MainLayout.tsx      # Navbar + <Outlet/> + Footer
│   │
│   ├── pages/                  # Route-level components
│   │   ├── HomePage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── LeadershipPage.tsx
│   │   ├── CorporatePage.tsx
│   │   ├── EventsPage.tsx
│   │   ├── GalleryPage.tsx
│   │   ├── ContactPage.tsx
│   │   └── NotFoundPage.tsx
│   │
│   ├── components/
│   │   ├── layout/                       # Navbar, Footer
│   │   ├── sections/                     # Every section is its own component,
│   │   │   │                             # grouped by the page it belongs to.
│   │   │   ├── shared/                   # Reused across pages
│   │   │   │   ├── PageHero.tsx
│   │   │   │   ├── FinalCTA.tsx
│   │   │   │   ├── Testimonials.tsx
│   │   │   │   ├── UpcomingEvents.tsx
│   │   │   │   ├── FeaturedOrganizations.tsx
│   │   │   │   └── index.ts              # barrel export
│   │   │   ├── home/                     # Home page sections
│   │   │   │   ├── Hero.tsx
│   │   │   │   ├── ImpactStats.tsx
│   │   │   │   ├── AboutPreview.tsx
│   │   │   │   ├── AreasOfInfluence.tsx
│   │   │   │   ├── VisionMission.tsx
│   │   │   │   ├── GalleryPreview.tsx
│   │   │   │   └── index.ts
│   │   │   ├── about/                    # About page sections
│   │   │   │   ├── AboutBiography.tsx
│   │   │   │   ├── AboutTimeline.tsx
│   │   │   │   ├── AboutValues.tsx
│   │   │   │   ├── AboutAwards.tsx
│   │   │   │   ├── AboutQuote.tsx
│   │   │   │   └── index.ts
│   │   │   ├── leadership/               # Leadership page sections
│   │   │   │   ├── LeadershipPhilosophy.tsx
│   │   │   │   ├── LeadershipPrinciples.tsx
│   │   │   │   ├── LeadershipPrograms.tsx
│   │   │   │   ├── LeadershipBooks.tsx
│   │   │   │   ├── LeadershipSpeakingTopics.tsx
│   │   │   │   └── index.ts
│   │   │   ├── corporate/                # Corporate page sections
│   │   │   │   ├── CorporateBio.tsx
│   │   │   │   ├── CorporateServices.tsx
│   │   │   │   ├── CorporateIndustries.tsx
│   │   │   │   ├── CorporateCaseStudies.tsx
│   │   │   │   └── index.ts
│   │   │   ├── events/                   # Events page sections
│   │   │   │   ├── FeaturedEvent.tsx
│   │   │   │   └── index.ts
│   │   │   ├── gallery/                  # Gallery page sections
│   │   │   │   ├── GalleryGrid.tsx       # (grid + lightbox + filters)
│   │   │   │   └── index.ts
│   │   │   ├── contact/                  # Contact page sections
│   │   │   │   ├── ContactInfo.tsx
│   │   │   │   ├── ContactForm.tsx
│   │   │   │   ├── ContactPanel.tsx      # Info + Form together
│   │   │   │   ├── ContactFAQ.tsx
│   │   │   │   ├── ContactMap.tsx
│   │   │   │   └── index.ts
│   │   │   └── index.ts                  # namespaced re-exports
│   │   ├── ui/                           # Reusable primitives
│   │   │   ├── Container.tsx
│   │   │   ├── Button.tsx                # incl. SmartButtonLink (internal/external)
│   │   │   ├── RichText.tsx              # renders admin-authored HTML
│   │   │   ├── Icon.tsx
│   │   │   ├── Reveal.tsx
│   │   │   ├── CountUp.tsx
│   │   │   └── SectionHeading.tsx
│   │   └── admin/
│   │       └── RichTextEditor.tsx        # WYSIWYG editor (HTML output)
│   │
│   ├── admin/                  # Admin dashboard (guarded by /admin)
│   │   ├── AdminLayout.tsx     # Sidebar shell + logout
│   │   ├── RequireAuth.tsx     # Route guard
│   │   ├── AdminLogin.tsx
│   │   ├── AdminDashboard.tsx
│   │   ├── AdminContent.tsx    # Site content editor (forms + JSON)
│   │   ├── AdminEvents.tsx / AdminEventEdit.tsx
│   │   ├── AdminBlog.tsx / AdminBlogEdit.tsx
│   │   └── components/         # Admin form primitives + MediaInput
│   │
│   ├── hooks/
│   │   ├── useReveal.ts        # Fade-in-on-scroll (IntersectionObserver)
│   │   └── useCountUp.ts       # Animated counter
│   │
│   ├── lib/
│   │   ├── supabase.ts         # Supabase client + live updates
│   │   ├── images.ts           # Upload resizing + responsive image URLs
│   │   ├── sanitize.ts         # HTML allow-list for rich text
│   │   ├── api.ts              # Data layer: site content, events, blog, media
│   │   ├── AuthContext.tsx     # Admin auth (Supabase Auth)
│   │   ├── ContentContext.tsx  # React context/provider for site content
│   │   └── utils.ts            # cn(), slugify(), isExternalUrl()
│   │
│   ├── data/
│   │   └── siteContent.ts      # Empty content shell; public content is admin-sourced
│   │
│   └── types/
│       └── content.ts          # SiteContent, EventItem, BlogPost interfaces
│
├── scripts/
│   └── generate-seo.mjs        # Sitemap, robots.txt, per-route HTML
├── supabase/
│   ├── migrations/             # Schema, access rules, storage bucket
│   └── seed.sql                # Starting site copy
├── vercel.json                 # Build, SPA rewrites, security headers
├── .env.example                # Env var template
├── index.html                  # HTML shell + Google Fonts
├── tailwind config lives in `src/index.css` via `@theme`
└── vite.config.ts
```

---

## Backend (Supabase)

Project: **David-owusu-portfolio**. The schema lives in `supabase/migrations`
and is already applied there. To rebuild it elsewhere, run the migrations in
order, then `supabase/seed.sql`.

### Environment variables

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Both are public by design. Never put a secret (`sb_secret_...`) or
`service_role` key in this project: `VITE_` values ship to every visitor.

### Admins and the owner

One admin is the **owner**. Only the owner sees **Admin → Admins**, where they
add, reset and remove the others. Other admins can edit everything else, but
cannot add or remove anyone or touch the owner; the database refuses it.

- **Add:** enter an email and send the person the setup link that appears. It
  works once and expires in an hour. The site does not email it.
- **New setup link:** for an admin who forgot their password or lost their
  phone. Their old password, app and sessions stop working at once.
- **Remove:** they are signed out and lose access immediately. The account stays
  in Supabase without any rights.

The link comes from the `invite-admin` Edge Function
(`supabase/functions/invite-admin`), the only place that uses the secret key.

On a new project, create the first user under **Authentication → Users → Add
user**, then make them the owner in the **SQL Editor**:

```sql
insert into private.admins (user_id, is_owner)
select id, true from auth.users where email = 'you@example.com';
```

### Signing in

Every admin needs a password **and** a code from an authenticator app. The app is
linked at the first sign-in. **Forgot password?** on the sign-in page emails a
one-time link; when the live address changes, add
`https://<your-domain>/admin/reset-password` under **Authentication → URL
Configuration → Redirect URLs** and set the **Site URL** there.

Supabase's built-in email only reaches members of your Supabase organization.
Other admins need custom SMTP for **Forgot password?**, or a new setup link from
the owner.

If the owner loses their phone, remove their authentication factor under
**Authentication → Users**, and the next sign-in offers the setup again.

### Security model

- **Visitors** read site content and *published* events and posts, and can
  submit forms. They can never read submissions or drafts.
- **Signed-in users** gain nothing extra unless listed in `private.admins`,
  which the API cannot reach. Row level security checks this on every request.
- **Admins** must also have used two-step sign-in, in a session that is under 12
  hours old and not signed out (`private.admin_status()`). The browser signs out
  after 30 minutes without activity.
- **Forms** are validated in the database and limited to 5 messages per
  10 minutes per visitor (300 per hour overall).
- **Uploads** are admin-only and images only (no SVG). Re-encoding them as WebP
  also removes metadata such as GPS location.
- **Rich text** is sanitized on save and on display. Production builds carry a
  Content Security Policy that blocks injected scripts.

Keep **Allow new users to sign up** turned off under **Authentication → Sign In
/ Providers**; the site has no public accounts.

### Deploying

`vercel.json` holds the build command, SPA rewrites, and security headers. Set
the two `VITE_SUPABASE_*` variables in the host's settings. The deploy build
also regenerates the sitemap and per-route HTML from published content, so
redeploy after publishing to refresh them.

---

## Admin Dashboard

Use the **Admin** link at the bottom of any page (or go to `/admin`). It asks
for a sign-in unless you are already signed in. Once signed in, every public page shows a bar with **Admin
dashboard** and **Edit this page**; visitors never see it.

| Section          | Route              | Manages                                                       |
| ---------------- | ------------------ | ------------------------------------------------------------- |
| Dashboard        | `/admin`           | Counts, latest messages, shortcuts                            |
| Site content     | `/admin/content`   | Menu, buttons, home page, key numbers, every page title and section heading, institutions, testimonials, about, leadership, corporate, contact, FAQs, footer, legal pages, and an **Advanced (JSON)** view |
| Events           | `/admin/events`    | Create / edit / delete events; each gets its own detail page at `/events/:slug` |
| Blog             | `/admin/blog`      | Create / edit / delete articles shown at `/blog` and `/blog/:slug` |
| Gallery          | `/admin/gallery`   | Photos on the Gallery page and home page |
| Images           | `/admin/media`     | Every image, where it is used, uploading, and deleting unused ones |
| Messages         | `/admin/messages`  | Form messages and event registrations |
| Admins           | `/admin/admins`    | Owner only: who can use the admin |

**Rich text:** event and article bodies use the editor in
`src/components/admin/RichTextEditor.tsx` (headings, bold/italic/underline,
lists, quotes, links) and render via `src/components/ui/RichText.tsx`.

**Images:** any image field lets you choose from the library, upload a file up to
25 MB, or paste a URL.
The browser scales it to at most 1920 px and sends each size, still lossless, to
the `compress-image` Edge Function (`supabase/functions/compress-image`). The
function checks that the caller is an admin, compresses to visually lossless
WebP, and stores the files in the `media` bucket. The starting photos live in
`public/media` and can be replaced from the admin like any other image.

To redeploy a function after a change:
`npx supabase functions deploy compress-image` (or `invite-admin`).

**Navbar buttons:** the two CTA buttons are configured under *Site content →
General and buttons*. They accept internal paths (`/contact`) or external URLs
(`https://…`) and render correctly for both via `SmartButtonLink`.

### How data flows

- **Public content** — `useContent()` reads the merged `SiteContent`
  (defaults + stored blob + published events) provided by `ContentProvider`.
- **Events / blog** — fetched from their tables in
  `src/lib/api.ts`. Detail pages load a single item by slug.
- **Auth** — `src/lib/AuthContext.tsx` wraps Supabase Auth; `RequireAuth`
  guards all `/admin` routes, and the database enforces the same rule.

---

## Brand System

- **Fonts** – Playfair Display (headings), Poppins (body). Loaded from Google
  Fonts in `index.html`.
- **Colors** – Royal Blue `#0B3C91`, Navy `#102542`, Gold `#C8A046`, Light
  `#F5F7FA`, Slate `#1F2937`. Wired into Tailwind via `@theme` in
  `src/index.css` — use e.g. `text-royal`, `bg-navy`, `text-gold`.
- **Layout** – Editorial: large serif headlines, hairline rules instead of card
  grids, squared images. `SplitSection` pins a heading beside its content;
  `SectionHeading` sits above full-width sections.
- **Motif** – `Globe` (`src/components/ui/Globe.tsx`), a line-drawn globe used in
  the hero, page headers, and as the fallback when an event or article has no image.
- **Gold on light backgrounds** is for icons, lines, and buttons only; as text it
  is too faint to read. Use navy or royal there.
- **Motion** – Fade-in on scroll (`useReveal`) and count-up stats (`useCountUp`),
  with fades disabled for visitors who prefer reduced motion.

---

## Pages

Pages are pure **composition** — they only import and arrange section
components. All layout, styling, and content-fetching happens inside the
section components themselves. That means editing a page never requires
touching JSX/HTML — you just reorder or add/remove components.

Example — `src/pages/AboutPage.tsx`:

```tsx
import {
  AboutAwards, AboutBiography, AboutQuote,
  AboutTimeline, AboutValues,
} from "../components/sections/about";
import { FinalCTA, PageHero } from "../components/sections/shared";

export function AboutPage() {
  const { about } = useContent();
  return (
    <>
      <PageHero title="..." imageUrl={about.heroImage} />
      <AboutBiography />
      <AboutTimeline />
      <AboutValues />
      <AboutAwards />
      <AboutQuote />
      <FinalCTA />
    </>
  );
}
```

| Route          | Page                | Composed of                                          |
| -------------- | ------------------- | ---------------------------------------------------- |
| `/`            | HomePage            | Hero, ImpactStats, AboutPreview, AreasOfInfluence, VisionMission, FeaturedOrganizations, UpcomingEvents, Testimonials, GalleryPreview, FinalCTA |
| `/about`       | AboutPage           | PageHero, AboutBiography, AboutTimeline, AboutValues, AboutAwards, AboutQuote, FinalCTA |
| `/leadership`  | LeadershipPage      | PageHero, LeadershipPhilosophy, LeadershipPrinciples, LeadershipPrograms, LeadershipBooks, LeadershipSpeakingTopics, Testimonials, FinalCTA |
| `/corporate`   | CorporatePage       | PageHero, CorporateBio, CorporateServices, CorporateIndustries, CorporateCaseStudies, FeaturedOrganizations, FinalCTA |
| `/events`      | EventsPage          | PageHero, FeaturedEvent, UpcomingEvents, FinalCTA    |
| `/events/:slug`| EventDetailPage     | Event hero, rich-text body, details sidebar, FinalCTA |
| `/blog`        | BlogPage            | PageHero, article grid, FinalCTA                     |
| `/blog/:slug`  | BlogPostPage        | Article hero, rich-text body, tags, FinalCTA         |
| `/gallery`     | GalleryPage         | PageHero, GalleryGrid, FinalCTA                      |
| `/contact`     | ContactPage         | PageHero, ContactPanel (Info + Form), ContactFAQ, ContactMap |
| `/admin/*`     | Admin dashboard     | Login, dashboard, content editor, events, blog       |
| `*`            | NotFoundPage        | 404                                                  |

### Wiring a component to the CMS

Every section component reads its own slice of content via `useContent()`:

```tsx
// src/components/sections/about/AboutBiography.tsx
export function AboutBiography() {
  const { about } = useContent();
  return (
    <section>
      {about.biography.map((p, i) => <p key={i}>{p}</p>)}
    </section>
  );
}
```

So when you edit `about.biography` in the admin (Site Content → Advanced JSON),
the component picks it up automatically — no page-level changes required.
