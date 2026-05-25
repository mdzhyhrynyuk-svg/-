# Army Chat

Минимальный WebRTC видеочат: Netlify отдает сайт, Render держит signaling-сервер.

## Локальный запуск

```bash
npm install
npm start
```

Открыть:

```txt
http://localhost:3000
```

## Деплой сервера на Render

1. Залей эту папку в GitHub.
2. В Render создай `New Web Service`.
3. Выбери этот GitHub репозиторий.
4. Настройки:
   - Name: `army-chat-server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Plan: `Free`
5. После деплоя Render должен дать адрес:

```txt
https://army-chat-server.onrender.com
```

Если Render даст другой адрес, поменяй его в `public/config.js`.

## Деплой сайта на Netlify

1. В Netlify выбери `Add new site`.
2. Подключи тот же GitHub репозиторий.
3. Настройки:
   - Build command: оставить пустым
   - Publish directory: `public`
4. Нажми Deploy.

После этого пользователь открывает Netlify-ссылку и нажимает `Подключиться`.
