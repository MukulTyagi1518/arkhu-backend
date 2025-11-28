const jwt = require('jsonwebtoken');
const { BusinessUser, PasswordResetOTP } = require('../models');
const emailService = require('../utils/emailService');
const OTPGenerator = require('../utils/otpGenerator');

const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

exports.businessSignup = async (req, res) => {
  try {
    const {
      fullName,
      businessName,
      jobTitle,
      companySize,
      country,
      address,
      zipCode,
      workEmail,
      phone,
      password
    } = req.body;

    // Check if business user already exists
    const existingUser = await BusinessUser.findOne({ where: { workEmail } });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Business account with this email already exists'
      });
    }

    // Create new business user
    const businessUser = await BusinessUser.create({
      fullName,
      businessName,
      jobTitle,
      companySize,
      country,
      address,
      zipCode,
      workEmail: workEmail.toLowerCase(),
      phone,
      password
    });

    // Generate token
    const token = generateToken(businessUser.id);

    // Send welcome email
    await emailService.sendWelcomeEmail(businessUser.workEmail, businessUser.fullName);

    res.status(201).json({
      success: true,
      message: 'Business account created successfully',
      data: {
        user: businessUser.toSafeJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Business signup error:', error);
    
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        success: false,
        message: 'Business email already exists'
      });
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error during registration',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.businessLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find business user by email (case insensitive)
    const businessUser = await BusinessUser.findOne({ 
      where: { workEmail: email.toLowerCase() } 
    });
    
    if (!businessUser) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check password
    const isPasswordValid = await businessUser.checkPassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if user is active
    if (!businessUser.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact support.'
      });
    }

    // Generate token
    const token = generateToken(businessUser.id);

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        user: businessUser.toSafeJSON(),
        token
      }
    });
  } catch (error) {
    console.error('Business login error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during login',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    // Check if business user exists
    const businessUser = await BusinessUser.findOne({ 
      where: { workEmail: email.toLowerCase() } 
    });
    
    if (!businessUser) {
      // Return success even if user doesn't exist for security
      return res.json({
        success: true,
        message: 'If a business account with this email exists, reset instructions will be sent'
      });
    }

    // Generate OTP
    const otp = OTPGenerator.generateOTP();
    const expiresAt = OTPGenerator.getExpiryTime();

    // Save OTP to database
    await PasswordResetOTP.create({
      businessUserId: businessUser.id,
      email: businessUser.workEmail,
      otpCode: otp,
      expiresAt
    });

    // Send OTP via email
    const emailSent = await emailService.sendPasswordResetOTP(
      businessUser.workEmail, 
      otp, 
      businessUser.fullName
    );

    if (!emailSent) {
      return res.status(500).json({
        success: false,
        message: 'Failed to send OTP email. Please try again.'
      });
    }

    res.json({
      success: true,
      message: 'OTP sent to your business email for password reset'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset request',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    // Find valid OTP
    const otpRecord = await PasswordResetOTP.findOne({
      where: {
        email: email.toLowerCase(),
        otpCode: otp,
        isUsed: false,
        expiresAt: { [require('sequelize').Op.gt]: new Date() }
      },
      include: [{
        model: BusinessUser,
        as: 'businessUser',
        attributes: ['id']
      }]
    });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      });
    }

    // Find and update user password
    const businessUser = await BusinessUser.findByPk(otpRecord.businessUserId);
    if (!businessUser) {
      return res.status(404).json({
        success: false,
        message: 'Business account not found'
      });
    }

    // Update password
    businessUser.password = newPassword;
    await businessUser.save();

    // Mark OTP as used
    otpRecord.isUsed = true;
    await otpRecord.save();

    res.json({
      success: true,
      message: 'Password reset successfully. You can now login with your new password.'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during password reset',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

exports.getBusinessProfile = async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: req.user.toSafeJSON()
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};