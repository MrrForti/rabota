[README.md](https://github.com/user-attachments/files/36970007/README.md)
hike planner Backend
серверная часть приложения для планирования туристических походов.

технологии
- node.js
- express.js
- MySQL
- sequelize orm

возможности
- регистрация и авторизация пользователей.
- создание, просмотр, редактирование и удаление походов
- присоединение к походам
- комментарии и список снаряжения
- избранные походы

запуск проекта
1. установить зависимости: npm install
2. создать базу данных MySQL hike_planner
3. создать файл .env на основе .env.example и указать настройки подключения к БД и JWT_SECRET
4. синхронизировать базу данных: npm run db:sync
5. запустить сервер: npm start
Сервер: http://localhost:3000
Проверк: http://localhost:3000/api/health
