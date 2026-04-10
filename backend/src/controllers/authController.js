const User = require('../models/User');

/**
 * @route POST /api/auth/login
 * @access Public
 */
const loginUser = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      res.status(400);
      throw new Error("Please provide email and password");
    }

    const user = await User.findByEmail(email).populate('collegeId', 'name walletAddress');

    if (user && (await user.comparePassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        college: user.collegeId,
        token: user.generateJWT()
      });
    } else {
      res.status(401);
      throw new Error("Invalid email or password");
    }
  } catch (err) {
    next(err);
  }
};

/**
 * @route POST /api/auth/register
 * @access Public / Admin
 */
const registerCollegeAdmin = async (req, res, next) => {
  try {
    const { name, email, password, walletAddress } = req.body;
    
    if (!name || !email || !password || !walletAddress) {
      res.status(400);
      throw new Error("Please complete all fields");
    }

    const userExists = await User.findByEmail(email);
    if (userExists) {
      res.status(400);
      throw new Error("User with that email already exists");
    }

    const user = await User.create({
      name, 
      email, 
      password, 
      role: 'college', 
      walletAddress
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        walletAddress: user.walletAddress,
        token: user.generateJWT()
      });
    } else {
      res.status(400);
      throw new Error("Invalid user data configuration");
    }
  } catch (err) {
    next(err);
  }
};

module.exports = { loginUser, registerCollegeAdmin };
