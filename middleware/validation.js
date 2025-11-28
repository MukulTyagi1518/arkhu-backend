const validator = require('validator');

const validateBusinessSignup = (req, res, next) => {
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

  const errors = [];

  // Full Name validation
  if (!fullName || fullName.trim().length < 2) {
    errors.push('Full name must be at least 2 characters long');
  }

  // Business Name validation
  if (!businessName || businessName.trim().length < 2) {
    errors.push('Business name must be at least 2 characters long');
  }

  // Job Title validation
  if (!jobTitle || jobTitle.trim().length < 2) {
    errors.push('Job title must be at least 2 characters long');
  }

  // Company Size validation
  if (!companySize) {
    errors.push('Company size is required');
  }

  // Country validation
  if (!country) {
    errors.push('Country is required');
  }

  // Address validation
  if (!address || address.trim().length < 5) {
    errors.push('Address must be at least 5 characters long');
  }

  // ZIP Code validation
  if (!zipCode || zipCode.trim().length < 3) {
    errors.push('Valid ZIP/PIN code is required');
  }

  // Email validation
  if (!workEmail || !validator.isEmail(workEmail)) {
    errors.push('Valid work email is required');
  }

  // Phone validation
  if (!phone || !validator.isMobilePhone(phone, 'any', { strictMode: false })) {
    errors.push('Valid phone number is required');
  }

  // Password validation
  if (!password || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

const validateBusinessLogin = (req, res, next) => {
  const { email, password } = req.body;

  const errors = [];

  if (!email || !validator.isEmail(email)) {
    errors.push('Valid business email is required');
  }

  if (!password) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

const validateResetPasswordRequest = (req, res, next) => {
  const { email } = req.body;

  if (!email || !validator.isEmail(email)) {
    return res.status(400).json({
      success: false,
      message: 'Valid business email is required'
    });
  }

  next();
};

const validateResetPasswordConfirm = (req, res, next) => {
  const { email, otp, newPassword } = req.body;

  const errors = [];

  if (!email || !validator.isEmail(email)) {
    errors.push('Valid business email is required');
  }

  if (!otp || !validator.isNumeric(otp) || otp.length !== 6) {
    errors.push('Valid 6-digit OTP is required');
  }

  if (!newPassword || newPassword.length < 6) {
    errors.push('New password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors
    });
  }

  next();
};

module.exports = {
  validateBusinessSignup,
  validateBusinessLogin,
  validateResetPasswordRequest,
  validateResetPasswordConfirm
};