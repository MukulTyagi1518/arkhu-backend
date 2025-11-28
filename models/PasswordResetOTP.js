const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PasswordResetOTP = sequelize.define('PasswordResetOTP', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  businessUserId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'business_user_id'
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  },
  otpCode: {
    type: DataTypes.STRING(6),
    allowNull: false,
    field: 'otp_code'
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'expires_at'
  },
  isUsed: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_used'
  },
  createdAt: {
    type: DataTypes.DATE,
    field: 'created_at'
  }
}, {
  tableName: 'password_reset_otps',
  timestamps: true,
  updatedAt: false,
  indexes: [
    {
      fields: ['email', 'is_used']
    },
    {
      fields: ['expires_at']
    }
  ]
});

module.exports = PasswordResetOTP;