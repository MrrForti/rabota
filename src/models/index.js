const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(80), allowNull: false },
  email: { type: DataTypes.STRING(160), allowNull: false, unique: true, validate: { isEmail: true } },
  passwordHash: { type: DataTypes.STRING(255), allowNull: false },
  bio: { type: DataTypes.TEXT, allowNull: true },
  role: { type: DataTypes.ENUM('user', 'organizer', 'admin'), allowNull: false, defaultValue: 'user' }
}, { tableName: 'users', defaultScope: { attributes: { exclude: ['passwordHash'] } }, scopes: { withPassword: { attributes: {} } } });

const Hike = sequelize.define('Hike', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  title: { type: DataTypes.STRING(140), allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
  location: { type: DataTypes.STRING(180), allowNull: false },
  route: { type: DataTypes.TEXT, allowNull: true },
  startDate: { type: DataTypes.DATE, allowNull: false },
  endDate: { type: DataTypes.DATE, allowNull: true },
  difficulty: { type: DataTypes.ENUM('easy', 'moderate', 'hard', 'expert'), allowNull: false, defaultValue: 'moderate' },
  category: { type: DataTypes.STRING(80), allowNull: true },
  maxParticipants: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 10 },
  status: { type: DataTypes.ENUM('open', 'full', 'cancelled', 'completed'), allowNull: false, defaultValue: 'open' }
}, { tableName: 'hikes' });

const HikeParticipant = sequelize.define('HikeParticipant', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected', 'withdrawn'), allowNull: false, defaultValue: 'approved' }
}, { tableName: 'hike_participants', indexes: [{ unique: true, fields: ['hike_id', 'user_id'] }] });

const Comment = sequelize.define('Comment', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  text: { type: DataTypes.TEXT, allowNull: false }
}, { tableName: 'comments' });

const GearItem = sequelize.define('GearItem', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING(140), allowNull: false },
  description: { type: DataTypes.STRING(500), allowNull: true },
  isRequired: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
}, { tableName: 'gear_items' });

const Favorite = sequelize.define('Favorite', {
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true }
}, { tableName: 'favorites', indexes: [{ unique: true, fields: ['user_id', 'hike_id'] }] });

User.hasMany(Hike, { as: 'organizedHikes', foreignKey: { name: 'organizerId', allowNull: false } });
Hike.belongsTo(User, { as: 'organizer', foreignKey: 'organizerId' });

User.belongsToMany(Hike, { through: HikeParticipant, as: 'joinedHikes', foreignKey: 'userId' });
Hike.belongsToMany(User, { through: HikeParticipant, as: 'participants', foreignKey: 'hikeId' });
HikeParticipant.belongsTo(User, { foreignKey: 'userId' });
HikeParticipant.belongsTo(Hike, { foreignKey: 'hikeId' });

Hike.hasMany(Comment, { as: 'comments', foreignKey: { name: 'hikeId', allowNull: false }, onDelete: 'CASCADE' });
Comment.belongsTo(Hike, { foreignKey: 'hikeId' });
Comment.belongsTo(User, { as: 'author', foreignKey: { name: 'userId', allowNull: false } });

Hike.hasMany(GearItem, { as: 'gear', foreignKey: { name: 'hikeId', allowNull: false }, onDelete: 'CASCADE' });
GearItem.belongsTo(Hike, { foreignKey: 'hikeId' });

User.belongsToMany(Hike, { through: Favorite, as: 'favorites', foreignKey: 'userId' });
Hike.belongsToMany(User, { through: Favorite, as: 'favoritedBy', foreignKey: 'hikeId' });

module.exports = { sequelize, User, Hike, HikeParticipant, Comment, GearItem, Favorite };
