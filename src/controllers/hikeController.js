const { Op } = require('sequelize');
const { Hike, User, HikeParticipant, Comment, GearItem } = require('../models');

const includeOrganizer = { model: User, as: 'organizer', attributes: ['id', 'name', 'email'] };

exports.list = async (req, res) => {
  const { q, location, difficulty, category, dateFrom, dateTo, page = 1, limit = 20 } = req.query;
  const where = {};
  if (q) where[Op.or] = [{ title: { [Op.like]: `%${q}%` } }, { description: { [Op.like]: `%${q}%` } }];
  if (location) where.location = { [Op.like]: `%${location}%` };
  if (difficulty) where.difficulty = difficulty;
  if (category) where.category = category;
  if (dateFrom || dateTo) where.startDate = { ...(dateFrom ? { [Op.gte]: new Date(dateFrom) } : {}), ...(dateTo ? { [Op.lte]: new Date(dateTo) } : {}) };
  const pageNum = Math.max(1, Number(page));
  const pageSize = Math.min(100, Math.max(1, Number(limit)));
  const result = await Hike.findAndCountAll({
    where, include: [includeOrganizer],
    order: [['startDate', 'ASC']], limit: pageSize, offset: (pageNum - 1) * pageSize
  });
  res.json({ items: result.rows, pagination: { total: result.count, page: pageNum, limit: pageSize, pages: Math.ceil(result.count / pageSize) } });
};

exports.getOne = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id, {
    include: [includeOrganizer, { model: User, as: 'participants', attributes: ['id', 'name'], through: { attributes: ['status'] } },
      { model: Comment, as: 'comments', include: [{ model: User, as: 'author', attributes: ['id', 'name'] }] },
      { model: GearItem, as: 'gear' }]
  });
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  res.json({ hike });
};

exports.create = async (req, res) => {
  const required = ['title', 'description', 'location', 'startDate'];
  const missing = required.filter(k => !req.body[k]);
  if (missing.length) return res.status(400).json({ message: `Обязательные поля: ${missing.join(', ')}` });
  const hike = await Hike.create({ ...req.body, organizerId: req.user.id });
  res.status(201).json({ hike });
};

exports.update = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  if (hike.organizerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Изменять поход может только организатор' });
  const allowed = ['title', 'description', 'location', 'route', 'startDate', 'endDate', 'difficulty', 'category', 'maxParticipants', 'status'];
  const data = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  await hike.update(data);
  res.json({ hike });
};

exports.remove = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  if (hike.organizerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Удалять поход может только организатор' });
  await hike.destroy();
  res.json({ message: 'Поход удалён' });
};

exports.join = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike || hike.status !== 'open') return res.status(404).json({ message: 'Поход недоступен для записи' });
  if (hike.organizerId === req.user.id) return res.status(400).json({ message: 'Организатор уже является участником похода' });
  const count = await HikeParticipant.count({ where: { hikeId: hike.id, status: 'approved' } });
  if (count >= hike.maxParticipants) return res.status(409).json({ message: 'В походе нет свободных мест' });
  const [record, created] = await HikeParticipant.findOrCreate({ where: { hikeId: hike.id, userId: req.user.id }, defaults: { status: 'approved' } });
  if (!created && record.status !== 'withdrawn' && record.status !== 'rejected') return res.status(409).json({ message: 'Вы уже записаны на этот поход' });
  await record.update({ status: 'approved' });
  res.status(created ? 201 : 200).json({ message: 'Вы записаны на поход', participation: record });
};

exports.leave = async (req, res) => {
  const record = await HikeParticipant.findOne({ where: { hikeId: req.params.id, userId: req.user.id } });
  if (!record || record.status === 'withdrawn') return res.status(404).json({ message: 'Активная запись не найдена' });
  await record.update({ status: 'withdrawn' });
  res.json({ message: 'Вы покинули поход' });
};

exports.participants = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  if (hike.organizerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Список участников доступен организатору' });
  const participants = await HikeParticipant.findAll({ where: { hikeId: hike.id }, include: [{ model: User, attributes: ['id', 'name', 'email'] }] });
  res.json({ participants });
};
