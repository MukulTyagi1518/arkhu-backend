// index.js
const sequelize = require('../config/database');

const BusinessUser = require('./BusinessUser');
const PasswordResetOTP = require('./PasswordResetOTP');

// Define associations
BusinessUser.hasMany(PasswordResetOTP, { 
  foreignKey: 'businessUserId', 
  as: 'passwordResetOTPs' 
});

PasswordResetOTP.belongsTo(BusinessUser, { 
  foreignKey: 'businessUserId', 
  as: 'businessUser' 
});

const db = {
  sequelize,
  Sequelize: require('sequelize'),
  BusinessUser,
  PasswordResetOTP
};

module.exports = db;