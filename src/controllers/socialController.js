const { Comment, GearItem, Hike, Favorite } = require('../models');

exports.addComment = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  if (!req.body.text?.trim()) return res.status(400).json({ message: 'Текст комментария обязателен' });
  const comment = await Comment.create({ hikeId: hike.id, userId: req.user.id, text: req.body.text.trim() });
  res.status(201).json({ comment });
};

exports.deleteComment = async (req, res) => {
  const comment = await Comment.findByPk(req.params.commentId);
  if (!comment) return res.status(404).json({ message: 'Комментарий не найден' });
  if (comment.userId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Недостаточно прав' });
  await comment.destroy();
  res.json({ message: 'Комментарий удалён' });
};

exports.addGear = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  if (hike.organizerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Добавлять снаряжение может организатор' });
  if (!req.body.name?.trim()) return res.status(400).json({ message: 'Название снаряжения обязательно' });
  const item = await GearItem.create({ hikeId: hike.id, name: req.body.name.trim(), description: req.body.description, isRequired: !!req.body.isRequired });
  res.status(201).json({ item });
};

exports.deleteGear = async (req, res) => {
  const item = await GearItem.findByPk(req.params.itemId, { include: [{ model: Hike }] });
  if (!item) return res.status(404).json({ message: 'Элемент снаряжения не найден' });
  if (item.Hike.organizerId !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Недостаточно прав' });
  await item.destroy();
  res.json({ message: 'Элемент удалён' });
};

exports.toggleFavorite = async (req, res) => {
  const hike = await Hike.findByPk(req.params.id);
  if (!hike) return res.status(404).json({ message: 'Поход не найден' });
  const existing = await Favorite.findOne({ where: { hikeId: hike.id, userId: req.user.id } });
  if (existing) {
    await existing.destroy();
    return res.json({ favorite: false });
  }
  await Favorite.create({ hikeId: hike.id, userId: req.user.id });
  res.status(201).json({ favorite: true });
};

exports.myFavorites = async (req, res) => {
  const { Hike } = require('../models');
  const favorites = await req.user.getFavorites({ include: [{ model: require('../models').User, as: 'organizer', attributes: ['id', 'name'] }] });
  res.json({ favorites });
};
