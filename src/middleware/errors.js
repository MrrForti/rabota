function notFound(req, res) {
  res.status(404).json({ message: 'Маршрут не найден' });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({ message: 'Такая запись уже существует' });
  }
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ message: 'Ошибка данных', details: err.errors?.map(e => e.message) });
  }
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Внутренняя ошибка сервера'
  });
}

module.exports = { notFound, errorHandler };
