require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;
async function start() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET не задан в .env');
  await sequelize.authenticate();
  console.log('Подключение к MySQL установлено');
  await sequelize.sync();
  console.log('Модели синхронизированы');
  app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));
}
start().catch(err => { console.error('Ошибка запуска:', err); process.exit(1); });
