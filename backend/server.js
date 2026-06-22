const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// ✅ Image Upload Setup (Local Storage)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|gif/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images only!');
    }
  }
});

// Create uploads folder if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// MongoDB Connection
const MONGODB_URL = 'mongodb://localhost:27017/social_media_app';

mongoose.connect(MONGODB_URL)
  .then(() => console.log('✅ MongoDB Connected Successfully!'))
  .catch(err => console.log('❌ MongoDB Error:', err));

// ============== USER SCHEMA ==============
const userSchema = new mongoose.Schema({
  username: { 
    type: String, 
    required: true, 
    unique: true,
    trim: true
  },
  email: { 
    type: String, 
    required: true, 
    unique: true,
    lowercase: true
  },
  password: { 
    type: String, 
    required: true 
  },
  fullName: { 
    type: String, 
    required: true 
  },
  bio: { 
    type: String, 
    default: '' 
  },
  avatar: { 
    type: String, 
    default: 'default-avatar.png' 
  },
  coverPhoto: {
    type: String,
    default: ''
  },
  followersCount: { 
    type: Number, 
    default: 0 
  },
  followingCount: { 
    type: Number, 
    default: 0 
  }
}, { 
  timestamps: true 
});

// ============== POST SCHEMA ==============
const postSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Post content is required'],
    maxlength: 500
  },
  image: {
    type: String,
    default: ''
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likesCount: {
    type: Number,
    default: 0
  },
  commentsCount: {
    type: Number,
    default: 0
  },
  privacy: {
    type: String,
    enum: ['public', 'followers', 'private'],
    default: 'public'
  }
}, {
  timestamps: true
});

// ============== COMMENT SCHEMA ==============
const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
    maxlength: 300
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  likesCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// ============== FOLLOW SCHEMA ==============
const followSchema = new mongoose.Schema({
  follower: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  following: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

followSchema.index({ follower: 1, following: 1 }, { unique: true });

// Create models
const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);
const Comment = mongoose.model('Comment', commentSchema);
const Follow = mongoose.model('Follow', followSchema);

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'mysecretkey', { 
    expiresIn: '30d' 
  });
};

// Middleware to protect routes
const protect = async (req, res, next) => {
  let token;
  
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      token = req.headers.authorization.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'mysecretkey');
      req.user = await User.findById(decoded.id).select('-password');
      next();
    } catch (error) {
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }
  
  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

// ============== HEALTH CHECK ==============
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Server is running!',
    timestamp: new Date().toISOString()
  });
});

// ============== AUTH ROUTES ==============

// Register user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password, fullName } = req.body;
    
    const userExists = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    
    if (userExists) {
      return res.status(400).json({ 
        message: 'User already exists with this email or username' 
      });
    }
    
    const user = await User.create({
      username,
      email,
      password,
      fullName
    });
    
    const token = generateToken(user._id);
    
    res.status(201).json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    const isPasswordValid = await user.comparePassword(password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    const token = generateToken(user._id);
    
    res.json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        avatar: user.avatar,
        bio: user.bio,
        followersCount: user.followersCount,
        followingCount: user.followingCount
      },
      token
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get current user
app.get('/api/auth/me', protect, async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

// Get all users (for testing and search)
app.get('/api/users', async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Get user by ID (for profile)
app.get('/api/users/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Update user profile
app.put('/api/users/:userId', protect, async (req, res) => {
  try {
    const { fullName, bio, username } = req.body;
    
    // Check if user is updating their own profile
    if (req.params.userId !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    const user = await User.findById(req.params.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.fullName = fullName || user.fullName;
    user.bio = bio || user.bio;
    user.username = username || user.username;
    
    await user.save();
    
    res.json({
      success: true,
      user: {
        _id: user._id,
        username: user.username,
        fullName: user.fullName,
        bio: user.bio,
        avatar: user.avatar
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Upload avatar
app.post('/api/users/avatar', protect, upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    
    const user = await User.findById(req.user._id);
    user.avatar = `/uploads/${req.file.filename}`;
    await user.save();
    
    res.json({
      success: true,
      avatar: user.avatar
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Search users
app.get('/api/search/users', async (req, res) => {
  try {
    const { q } = req.query;
    if (!q) {
      return res.json([]);
    }
    
    const users = await User.find({
      $or: [
        { username: { $regex: q, $options: 'i' } },
        { fullName: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ]
    }).select('-password').limit(20);
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============== POST ROUTES ==============

// ✅ Create post with image
app.post('/api/posts', protect, upload.single('image'), async (req, res) => {
  try {
    const { content, privacy } = req.body;
    
    const postData = {
      content,
      privacy,
      author: req.user._id
    };
    
    if (req.file) {
      postData.image = `/uploads/${req.file.filename}`;
    }
    
    const post = await Post.create(postData);
    
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'username fullName avatar');
    
    res.status(201).json({
      success: true,
      post: populatedPost
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get all posts
app.get('/api/posts', protect, async (req, res) => {
  try {
    const posts = await Post.find({ privacy: 'public' })
      .populate('author', 'username fullName avatar')
      .sort('-createdAt')
      .limit(20);
    
    res.json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Get user's posts
app.get('/api/users/:userId/posts', async (req, res) => {
  try {
    const posts = await Post.find({ author: req.params.userId })
      .populate('author', 'username fullName avatar')
      .sort('-createdAt');
    
    res.json({
      success: true,
      posts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get single post
app.get('/api/posts/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username fullName avatar');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    res.json({
      success: true,
      post
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Like/Unlike post
app.post('/api/posts/:id/like', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const hasLiked = post.likes.includes(req.user._id);
    
    if (hasLiked) {
      post.likes = post.likes.filter(id => id.toString() !== req.user._id.toString());
      post.likesCount--;
    } else {
      post.likes.push(req.user._id);
      post.likesCount++;
    }
    
    await post.save();
    
    res.json({
      success: true,
      liked: !hasLiked,
      likesCount: post.likesCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete post
app.delete('/api/posts/:id', protect, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    if (post.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await post.deleteOne();
    
    res.json({
      success: true,
      message: 'Post deleted'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============== COMMENT ROUTES ==============

// Add comment
app.post('/api/posts/:postId/comments', protect, async (req, res) => {
  try {
    const { content } = req.body;
    const post = await Post.findById(req.params.postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const comment = await Comment.create({
      content,
      author: req.user._id,
      post: req.params.postId
    });
    
    post.commentsCount++;
    await post.save();
    
    const populatedComment = await Comment.findById(comment._id)
      .populate('author', 'username fullName avatar');
    
    res.status(201).json({
      success: true,
      comment: populatedComment
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get comments
app.get('/api/posts/:postId/comments', protect, async (req, res) => {
  try {
    const comments = await Comment.find({ post: req.params.postId })
      .populate('author', 'username fullName avatar')
      .sort('-createdAt');
    
    res.json({
      success: true,
      count: comments.length,
      comments
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete comment
app.delete('/api/comments/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }
    
    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await Post.findByIdAndUpdate(comment.post, { $inc: { commentsCount: -1 } });
    await comment.deleteOne();
    
    res.json({
      success: true,
      message: 'Comment deleted'
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============== FOLLOW ROUTES ==============

// Follow user
app.post('/api/follow/:userId', protect, async (req, res) => {
  try {
    if (req.params.userId === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot follow yourself' });
    }
    
    const alreadyFollowing = await Follow.findOne({
      follower: req.user._id,
      following: req.params.userId
    });
    
    if (alreadyFollowing) {
      return res.status(400).json({ message: 'Already following' });
    }
    
    await Follow.create({
      follower: req.user._id,
      following: req.params.userId
    });
    
    await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: 1 } });
    await User.findByIdAndUpdate(req.params.userId, { $inc: { followersCount: 1 } });
    
    res.json({ success: true, message: 'Followed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Unfollow user
app.delete('/api/follow/:userId', protect, async (req, res) => {
  try {
    const follow = await Follow.findOneAndDelete({
      follower: req.user._id,
      following: req.params.userId
    });
    
    if (!follow) {
      return res.status(404).json({ message: 'Not following' });
    }
    
    await User.findByIdAndUpdate(req.user._id, { $inc: { followingCount: -1 } });
    await User.findByIdAndUpdate(req.params.userId, { $inc: { followersCount: -1 } });
    
    res.json({ success: true, message: 'Unfollowed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Check if following
app.get('/api/follow/status/:userId', protect, async (req, res) => {
  try {
    const follow = await Follow.findOne({
      follower: req.user._id,
      following: req.params.userId
    });
    
    res.json({ isFollowing: !!follow });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get feed posts
app.get('/api/feed', protect, async (req, res) => {
  try {
    const following = await Follow.find({ follower: req.user._id }).select('following');
    const followingIds = following.map(f => f.following);
    followingIds.push(req.user._id);
    
    const posts = await Post.find({ 
      author: { $in: followingIds },
      privacy: 'public'
    })
    .populate('author', 'username fullName avatar')
    .sort('-createdAt')
    .limit(20);
    
    res.json({
      success: true,
      count: posts.length,
      posts
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============== START SERVER ==============
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Health check: http://localhost:${PORT}/health`);
  console.log(`📸 Uploads available at: http://localhost:${PORT}/uploads\n`);
});