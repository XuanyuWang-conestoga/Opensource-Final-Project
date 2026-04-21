import express from "express";
import { authenticateToken } from '../middleware/authentication';
import forumHandler from '../../../infrastructure/forumHandler';

const router = express.Router();

// Posts Routes
router.post("/posts", authenticateToken, forumHandler.createPost);
router.get("/posts", forumHandler.getAllPosts);
router.get("/posts/:id", forumHandler.getPostById);
router.put("/posts/:id", authenticateToken, forumHandler.updatePost);
router.delete("/posts/:id", authenticateToken, forumHandler.deletePost);

// Comments Routes
router.post("/comments", authenticateToken, forumHandler.createComment);
router.get("/posts/:postId/comments", forumHandler.getCommentsByPost);
router.put("/comments/:id", authenticateToken, forumHandler.updateComment);
router.delete("/comments/:id", authenticateToken, forumHandler.deleteComment);

// Interactions Routes
router.post("/posts/:id/like", authenticateToken, forumHandler.likePost);

export = router;
