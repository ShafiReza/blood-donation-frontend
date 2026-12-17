# Frontend commit plan (20+ meaningful commits)

Make these as you actually work (do not backdate):

```bash
git init && git branch -M main
git add package.json tsconfig.json next.config.ts .gitignore .env.example && git commit -m "chore: scaffold Next.js app"
git add tailwind.config.ts postcss.config.mjs components.json src/app/globals.css && git commit -m "style: Tailwind theme and brand palette"
git add src/lib/utils.ts src/lib/constants.ts src/types && git commit -m "feat: shared utilities and types"
git add src/lib/bd-locations.ts && git commit -m "feat: Bangladesh districts and upazilas dataset"
git add src/components/ui && git commit -m "feat(ui): button, input, card, badge, dialog, skeleton"
git add src/lib/api.ts src/lib/auth-client.ts src/services && git commit -m "feat: Axios client, Better Auth client and API services"
git add src/contexts src/app/providers.tsx src/app/layout.tsx src/app/icon.svg && git commit -m "feat(auth): auth context with persistent sessions"
git add src/schemas && git commit -m "feat: Zod form schemas"
git add src/components/navbar.tsx src/components/footer.tsx src/components/logo.tsx "src/app/(public)/layout.tsx" && git commit -m "feat(layout): navbar, footer and public layout"
git add "src/app/(public)/page.tsx" && git commit -m "feat(home): landing page sections"
git add src/components/donation-card.tsx "src/app/(public)/donation-requests" && git commit -m "feat: public donation requests and protected details"
git add "src/app/(public)/search" src/components/location-select.tsx && git commit -m "feat: donor search"
git add "src/app/(auth)" && git commit -m "feat(auth): login and registration with avatar upload"
git add src/components/sidebar.tsx src/app/dashboard/layout.tsx && git commit -m "feat(dashboard): responsive layout and sidebar"
git add src/components/states.tsx src/components/pagination.tsx src/components/confirm-dialog.tsx src/components/status-badge.tsx src/components/avatar.tsx && git commit -m "feat: reusable states, pagination and dialogs"
git add src/app/dashboard/page.tsx && git commit -m "feat(dashboard): donor and admin/volunteer dashboards with charts"
git add src/app/dashboard/profile && git commit -m "feat(profile): view and edit profile"
git add src/components/donation-form.tsx src/app/dashboard/create-donation-request "src/app/dashboard/edit-donation-request" && git commit -m "feat(donations): create and edit request forms"
git add src/components/request-table.tsx src/app/dashboard/my-donation-requests src/app/dashboard/all-blood-donation-request && git commit -m "feat(donations): request tables, filters and status actions"
git add src/app/dashboard/all-users && git commit -m "feat(admin): user management"
git add src/app/dashboard/funding && git commit -m "feat(funding): Stripe funding flow and history"
git add src/components/chatbot-widget.tsx && git commit -m "feat(chatbot): floating Gemini assistant widget"
git add src/app/not-found.tsx src/app/error.tsx && git commit -m "feat: not-found and error pages"
git add README.md COMMIT_PLAN.md && git commit -m "docs: README and deployment notes"
```
