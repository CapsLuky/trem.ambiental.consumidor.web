![Trem Ambiental](src/assets/marca.svg)

# Trem Ambiental — Bilingual Recycling & Rewards Management Platform

**Personal recycling rewards**

Choose a reward, see how many kilograms would close the gap and follow the order through pickup. Every point and achievement can be traced to a recorded weighing or delivery.

![Administrator overview in English](docs/portfolio/v3/en/operador/10-dashboard.png)

| A personal goal at 80% | Rewards on mobile |
| --- | --- |
| <img src="docs/portfolio/v3/en/10-meta-mobile.png" alt="Marina’s reward goal" width="285"> | <img src="docs/portfolio/v3/en/04-catalogo-mobile.png" alt="Reward catalog and point prices" width="285"> |

[Engagement and reward conversion](docs/portfolio/v3/en/operador/11-engajamento.png) · [English gallery](docs/portfolio/v3/en/) · [Brazilian Portuguese gallery](docs/portfolio/v3/pt-BR/) · [Freelancer project profile](docs/FREELANCER.md)

## Switching languages

Select **EN** or **PT** at sign-in or in the portal header. Try switching with a weight entered or a reward in your cart. The current route, form and session stay open. Each origin remembers its own choice after sign-out. Without a saved choice, the first supported browser language wins. Other languages default to US English.

The portals load common and validation messages at startup. Feature views request their own JSON files under `src/assets/i18n/{en,pt-BR}`. The shared language service updates Transloco 8.4.1, NG-ZORRO, chart labels, regional formats and the document language. The HTTP interceptor sends `Accept-Language` before and after sign-in. Views refresh localized data without resubmitting the action.

ASP.NET Core uses request localization, `IStringLocalizer` and paired resources. Clients that omit the header receive Brazilian Portuguese. Notifications include a stable `code`. Order lists include the numeric `pedidoStatus` alongside the display label. Dates follow the São Paulo operating calendar. Weights remain in kilograms and addresses use Brazilian postal codes.

Administrators maintain Portuguese source fields and optional English names and descriptions. Missing translations fall back to the original content. New order items capture both product names. Renaming a product leaves previous orders intact.

## From collection to pickup

```mermaid
flowchart LR
    A[Operator portal] -->|Weighing| N[Nginx]
    B[Consumer portal] -->|Goal and cart| N
    N -->|JWT| C[ASP.NET Core 10]
    C --> D[Domain services]
    D --> E[Dapper and MySqlConnector]
    E --> F[(MySQL 8.4)]
    F -->|Valid credits and orders| G[Progress and analytics]
    G --> A
    G --> B
```

A participant chooses a reward. At the desk an operator records weight. The API prices the material and updates goal history in the same transaction. Spending points on the selected item closes the goal at checkout. Delivery counts separately. Cancelling a weighing changes current progress and badges. Choosing a goal never holds stock or points.

The portals use Angular 22, NG-ZORRO 22, local Inter and Manrope fonts, Lucide icons and lazy Apache ECharts 6 visualizations with text alternatives. A same-origin proxy keeps API requests and product images on the portal host.

## Local demo

Check out `trem.ambiental.api`, `trem.ambiental.operador.web` and `trem.ambiental.consumidor.web` in one parent directory. Use Docker Compose, a POSIX shell and OpenSSL.

```sh
cd ../trem.ambiental.api
./init-demo.sh
docker compose up --build -d --wait
```

Open [the consumer portal](http://localhost:4201) and use `consumidor@example.test` with `DEMO_CONSUMIDOR` from the API's private .env. The two Nginx services share product photos and proxy /api/ to the .NET 10 backend. The internal MySQL 8.4 database initializes demo records on first start. Credentials are hashed with BCrypt. All outbound demo mail stays in /mail inside the API container.

At 120 points choose **Insulated bottle** as a goal under **Rewards**. Refresh **Home** after the operator weighs 5 kg of PET. Use **Redeem Now**, add the bottle to the cart and confirm the 150-point redemption. Check the 70-point balance and the Delivered status in My Orders.

| Role | Demo account | Scope |
| --- | --- | --- |
| 1 | admin@example.test | Administration and all desk operations |
| 2 | operador@example.test | Consumer registration, weighing and fulfillment |
| 3 | consumidor@example.test | Own account, rewards, cart and orders |
| 4 | parceiro@example.test | Partner features and existing API permissions |

Only roles 1 and 2 may sign into the operator portal. Refer to the [API guide](../trem.ambiental.api/README.md) for the account variables, standalone backend settings and the status codes.

The helper generates passwords and database secrets with OpenSSL and preserves any existing .env. Keep the file private. A new data volume initializes the deterministic demo. Apply the API repository's `db/03-evolution.sql` once for an existing v1 database. Then apply `db/05-localization.sql` once to the v2 schema before running v3. Use demo scripts only for fresh disposable volumes.

## Development

Use Node 22.23.2, Angular 22.3.4, CLI 22.3.2, CDK 22.3.5, NG-ZORRO 22.2.1, TypeScript 6.0.3, RxJS 7.8.2, zone.js 0.16.4 and @auth0/angular-jwt 5.2.0. The personal details module uses ngx-mask 22.3.2. Run these commands in this repository with the demo stack running.

```sh
npm ci
npm run build -- --configuration production
npm run test:ci
npm start
```

The development server listens on port 4301. Its proxy targets the API on 8080 and product images on 4201. Karma uses Jasmine and ChromeHeadless. Set CHROME_BIN to a local Chromium executable if needed.

Feature modules, routes, page components and API services live under src/app/contexto. The shell lives in contexto/inicio. Shared helpers and guards live in src/app/common. The authentication service posts email and senha to /api/v1/Autenticacao/login. Requests to /api/ carry the JWT. Check success, payload, messages and errors. A false payload can indicate a rejected business operation. Keep API authorization independent of menu visibility.

## Bilingual browser verification

Use a new disposable Compose project for each language. Run from the API directory. The scripts require Chromium and `unzip`. They create orders, update stock and temporarily remove a demo translation to test fallback. Run the checks below once per project, starting with the English project. For the second run change `DEMO_LANGUAGE` to `pt-BR` and use a different project name and ports.

```sh
export COMPOSE_PROJECT_NAME=trem-v3-en OP_PORT=6100 USER_PORT=6101 API_PORT=9180
docker compose up --build -d --wait
# For the second run use a new volume and a separate origin
# export COMPOSE_PROJECT_NAME=trem-v3-pt OP_PORT=6200 USER_PORT=6201 API_PORT=9280
# docker compose up --build -d --wait
```


Use a fresh disposable demo database. From the API directory run the following commands. The test changes data, checks balances and inventory through the UI, API and MySQL, and refreshes both galleries.

```sh
export DEMO_LANGUAGE=en-US
npm ci --prefix tests
(cd tests && npx playwright install chromium)
npm --prefix tests run evolution
npm --prefix tests run portfolio
npm --prefix tests run localization
npm --prefix tests run audit:ui
npm --prefix tests run lighthouse
```

## Design choices

The application builder keeps feature modules lazy. Karma and Jasmine run through the Angular build package. Charts load only when mounted. Each chart exposes the underlying values as text. Tables scroll inside their container on compact screens. The API owns authorization, balance and stock. The portal uses browser calculations only for previews. Playwright exercises the exchange across both portals and compares results against MySQL.

## Three versions

| Release | What changed |
| --- | --- |
| [v1](docs/portfolio/v1/) | Collection recording and storefront |
| [v2](docs/portfolio/v2/) | Personal goals, badges and program reporting |
| [v3](docs/portfolio/v3/) | Live language switching across both portals, localized API responses, historical product names and bilingual exports |

![Engagement dashboard in English](docs/portfolio/v3/en/operador/11-engajamento.png)

### Earlier releases

The original experience focused on recording weight and browsing a store. Version 2 follows a personal target through collection, checkout and delivery. The management view compares participation and redemption across time.

| Original | Version 2 |
| --- | --- |
| ![Original](docs/portfolio/v1/02-saldo-mobile.png) | ![Version 2](docs/portfolio/v2/10-meta-mobile.png) |

## Version 2 gallery

![Catalog](docs/portfolio/v2/04-catalogo.png)

![Impact](docs/portfolio/v2/12-impacto.png)

![Cart](docs/portfolio/v2/05-carrinho.png)

![Achievements](docs/portfolio/v2/13-conquistas-mobile.png)

[Original gallery](docs/portfolio/v1/) · [Version 2 desktop and mobile captures](docs/portfolio/v2/)
