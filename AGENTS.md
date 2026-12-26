# Consumer portal maintenance

Read [README.md](README.md) for the Angular 22 toolchain, Compose setup, MySQL fixtures, role table, JWT response format and gallery. Keep UI text in Brazilian Portuguese and documentation in English.

- Preserve the NgModule contexts, route guards, shared services, local Manrope and Inter fonts and the customized NG-ZORRO theme. Consumers review their point balance and ranking, browse rewards, manage a cart and track deliveries. Partners retain their own recycling history. First access uses an emailed reset link and a personal details form with a masked postal code.
- Keep same-origin /api/v1 requests and the development proxy aligned with nginx.conf. Never embed secrets or old environment URLs. Keep JWTs out of logs. Verify permissions with real sessions.
- Use Node 22.23.2 and npm ci. Run npm run build -- --configuration production and npm run test:ci. Update Angular, CLI, CDK, TypeScript and NG-ZORRO together with their supported peer ranges.
- To verify locally, start the four services from the sibling API repository with ./init-demo.sh and docker compose up --build -d --wait. Run npm --prefix tests run portfolio there after installing Playwright and Chromium. Use fresh demo data and inspect desktop and mobile images in docs/portfolio. Never capture login credentials.

## Product evolution

- Keep the forest green and lime identity, vector marks, Lucide icons, local photographs and pt-BR interaction text consistent across both portals. Use English for technical documentation and pt-BR for delivery reports.
- Preserve goal history and distinguish attainment, checkout and delivery. Recompute current progress and badges using valid records. Maintain JWT ownership and partner permissions. Keep the weighing UUID stable across retries.
- Keep the v1 gallery intact. Use a fresh disposable Compose project for the evolution and portfolio scripts, in that order. Check the six target viewport sizes, keyboard access, chart text, axe and Lighthouse. Inspect v2 screenshots for clipping and secrets.
- Use @angular/build for application and Karma targets. Keep standalone chart registration lazy. Edit src/styles.scss and src/theme.less for shared tokens and verify the matching sibling portal.
