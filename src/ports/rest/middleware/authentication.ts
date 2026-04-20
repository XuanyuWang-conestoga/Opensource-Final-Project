import express from 'express';
import jwt from 'jsonwebtoken';

export const generateAccessToken = (user: any) => {
  return jwt.sign({ name: user.userName, role: user.role }, "12345abc", {expiresIn: '10m'});
}

export const generateRefreshToken = (user: any) => {
  return jwt.sign({ name: user.userName, role: user.role }, "12345abc")
}

export const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader: string | undefined = req.headers['authorization'];
  const token = authHeader?.split(' ')[1];

  if(token == null){
    return res.status(401).json({
      message: 'No token provided',
    })
  }

  jwt.verify(token, "12345abc", (err, user) => {
    if(err) {
      return res.sendStatus(403);
    }
    req.user = user;
    next();
  })
}

export const authorizeSuperUser = (req: any, res: any, next: any) => {
  if (req.user.role !== 'superuser') {
    return res.status(403).json({ message: 'Access denied. Super user required.' });
  } 
  next();
}