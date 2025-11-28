const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const BusinessUser = sequelize.define('BusinessUser', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'full_name'
  },
  businessName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'business_name'
  },
  jobTitle: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'job_title'
  },
  companySize: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'company_size'
  },
  country: {
    type: DataTypes.STRING,
    allowNull: false
  },
  address: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  zipCode: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'zip_code'
  },
  workEmail: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      isEmail: true
    },
    field: 'work_email'
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  emailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'email_verified'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  createdAt: {
    type: DataTypes.DATE,
    field: 'created_at'
  },
  updatedAt: {
    type: DataTypes.DATE,
    field: 'updated_at'
  }
}, {
  tableName: 'business_users',
  timestamps: true,
  hooks: {
    beforeCreate: async (businessUser) => {
      if (businessUser.password) {
        businessUser.password = await bcrypt.hash(businessUser.password, 12);
      }
    },
    beforeUpdate: async (businessUser) => {
      if (businessUser.changed('password')) {
        businessUser.password = await bcrypt.hash(businessUser.password, 12);
      }
    }
  }
});

// Instance method to check password
BusinessUser.prototype.checkPassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Instance method to get user without password
BusinessUser.prototype.toSafeJSON = function() {
  const values = { ...this.toJSON() };
  delete values.password;
  return values;
};

module.exports = BusinessUser;