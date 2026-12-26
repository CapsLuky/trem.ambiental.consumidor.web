# Trem Ambiental · Consumer portal

Consumers review their point balance and ranking, browse rewards, manage a cart and track deliveries. Partners retain their own recycling history. First access uses an emailed reset link and a personal details form with a masked postal code.

## Local demo

Check out `trem.ambiental.api`, `trem.ambiental.operador.web` and `trem.ambiental.consumidor.web` in one parent directory. Use Docker Compose, a POSIX shell and OpenSSL.

```sh
cd ../trem.ambiental.api
./init-demo.sh
docker compose up --build -d --wait
```

Open [the consumer portal](http://localhost:4201) and use `consumidor@example.test` with `DEMO_CONSUMIDOR` from the API's private .env. The two Nginx services share product photos and proxy /api/ to the .NET 10 backend. The internal MySQL 8.4 database initializes demo records on first start. Credentials are hashed with BCrypt. All outbound demo mail stays in /mail inside the API container.

Start at 120 points. Reload Home after the operator credits 100 points. In Prateleira, choose the 150-point Garrafa térmica and confirm Fazer pedido. Check the 70-point balance and the Entregue status in Meus pedidos.

| Role | Demo account | Scope |
| --- | --- | --- |
| 1 | admin@example.test | Administration and all desk operations |
| 2 | operador@example.test | Consumer registration, weighing and fulfillment |
| 3 | consumidor@example.test | Own account, rewards, cart and orders |
| 4 | parceiro@example.test | Partner features and existing API permissions |

Only roles 1 and 2 may sign into the operator portal. Refer to the [API guide](../trem.ambiental.api/README.md) for the account variables, standalone backend settings and the status codes.

## Development

Use Node 22.23.2, Angular 22.3.4, CLI 22.3.2, CDK 22.3.5, NG-ZORRO 22.2.1, TypeScript 6.0.3, RxJS 7.8.2, zone.js 0.16.4 and @auth0/angular-jwt 5.2.0. The personal details module uses ngx-mask 22.3.2. Run these commands in this repository with the demo stack running.

```sh
npm ci
npm run build -- --configuration production
npm run test:ci
npm start
```

The development server listens on port 4301. Its proxy targets the API on 8080 and product images on 4201. Karma uses Jasmine and ChromeHeadless. Set CHROME_BIN to a local Chromium executable if needed.

Feature modules, routes, page components and API services live under src/app/contexto. Shared navigation, helpers and guards live under src/app/common. The authentication service posts email and senha to /api/v1/Autenticacao/login. Requests to /api/ carry the JWT. Check success, payload, messages and errors. A false payload can indicate a rejected business operation. Keep API authorization independent of menu visibility.

## Browser verification

Use a fresh disposable demo database. From the API directory run the following commands. The test changes data, checks balances and inventory through the UI, API and MySQL, and refreshes both galleries.

```sh
npm ci --prefix tests
(cd tests && npx playwright install chromium)
npm --prefix tests run portfolio
```

## Portfolio

![Consumer · login](docs/portfolio/01-login.png)

![Consumer · saldo](docs/portfolio/02-saldo.png)

![Consumer · credito](docs/portfolio/03-credito.png)

![Consumer · catalogo](docs/portfolio/04-catalogo.png)

![Consumer · carrinho](docs/portfolio/05-carrinho.png)

![Consumer · resgate](docs/portfolio/06-resgate.png)

![Consumer · historico](docs/portfolio/07-historico.png)

![Consumer · entregue](docs/portfolio/08-entregue.png)

![Consumer · saldo-final](docs/portfolio/09-saldo-final.png)

[Desktop and mobile captures](docs/portfolio/)
