import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { generateAccessToken, generateRefreshToken } from '../ports/rest/middleware/authentication';
import { UserQueries } from '../infrastructure/mongodb/queries/user';

// In-memory database for tracking active refresh tokens.
// In a production environment, this should ideally be moved to Redis or a database.
let refreshTokenDb: string[] = [];

// Registers a new user in the system
const createUser = async (userName: string, userPassword: string, role: any = 'user') => {
  if (!userName || !userPassword) {
    throw new Error('BAD_REQUEST: Username and password are required');
  }

  // Core Business Rule (Security): Passwords must be salted and hashed before persistence
  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash(userPassword, salt);

  const newUser = await UserQueries.createUser({
    userName,
    userPassword: hashedPassword,
    role
  });

  // Business Rule: Never return the password (even hashed) back to the client
  return { userName: newUser.userName, role: newUser.role };
};

// Authenticates a user and issues JWT tokens
const loginJwt = async (userName: string, userPassword: string) => {
  const user = await UserQueries.findUserByUsername(userName);
  if (!user) {
    throw new Error('UNAUTHORIZED: Invalid username or password.');
  }

  // Business Rule (Authentication): Compare provided plaintext password with stored hash
  const compareResult = await bcrypt.compare(userPassword, user.userPassword);
  if (!compareResult) {
    throw new Error('UNAUTHORIZED: Invalid username or password.');
  }

  // Business Rule (Session Management): Issue both Access and Refresh tokens
  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  
  // Track the refresh token in our active sessions 'database'
  refreshTokenDb.push(refreshToken);

  return { accessToken, refreshToken };
};

// Retrieves all registered users
const getAllUsers = async () => {
  const users = await UserQueries.findAllUsers();
  
  // Core Business Rule (Data Sanitization): Strip out sensitive fields (like passwords) 
  // before returning the list of users to the client.
  return users.map(u => ({ 
    userName: u.userName, 
    role: u.role, 
    createdAt: u.createdAt 
  }));
};

// Validates if the current request context contains an authenticated user
const checkUserAuthenticated = (user: any) => {
  if (!user) throw new Error('UNAUTHORIZED: User not found in token');
  return { message: 'user has access', user };
};

// Generates a new Access Token using a valid Refresh Token
const refreshToken = (token: string) => {
  if (!token) {
    throw new Error('UNAUTHORIZED: Token is missing');
  }

  // Business Rule: Ensure the refresh token is currently active and hasn't been revoked
  if (!refreshTokenDb.includes(token)) {
    throw new Error('FORBIDDEN: Token is invalid or expired');
  }

  try {
    // Synchronously verify the token signature
    const user = jwt.verify(token, '12345abc');
    
    // Issue a fresh access token
    const accessToken = generateAccessToken(user);
    return { accessToken };
  } catch (error) {
    throw new Error('FORBIDDEN: Token verification failed');
  }
};

// Logs a user out by revoking their refresh token
const logout = (token: string) => {
  // If no token is provided, safely assume the user is already "logged out"
  if (!token) return true; 
  
  // Core Business Rule (Session Termination): Invalidate the refresh token 
  // by removing it from the active database.
  refreshTokenDb = refreshTokenDb.filter((rt) => rt !== token);
  return true;
};

// Export all business logic functions
export default {
  createUser,
  loginJwt,
  getAllUsers,
  checkUserAuthenticated,
  refreshToken,
  logout,
};