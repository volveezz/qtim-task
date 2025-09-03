## Установка

```
git clone https://github.com/volveezz/qtim-task.git && cd qtim-task && pnpm i
```

## Проверка сервиса

> [!IMPORTANT]
> Сервис ожидает, что вы настроите значения окружения по примеру в `.env.example`
> а что у вас будет рабочий инстанс Redis/Postgres через `docker-compose.yml`

### Через E2E тесты:

```
pnpm test:e2e
```

### Через Swagger:

```
pnpm start:dev
```

а далее на:
[Swagger Docs](http://localhost:3000/api)
