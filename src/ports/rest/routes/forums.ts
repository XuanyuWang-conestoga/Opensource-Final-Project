import express from "express";
import { authenticateToken } from '../middleware/authentication';
import forumController from '../../../controllers/forum';

const router = express.Router();

// Posts routes
router.post("/posts", authenticateToken, forumController.createPost);
router.get("/posts", forumController.getAllPosts);
router.get("/posts/:id", forumController.getPostById);
router.put("/posts/:id", authenticateToken, forumController.updatePost);
router.delete("/posts/:id", authenticateToken, forumController.deletePost);

// Comments routes
router.post("/comments", authenticateToken, forumController.createComment);
router.get("/posts/:postId/comments", forumController.getCommentsByPost);
router.put("/comments/:id", authenticateToken, forumController.updateComment);
router.delete("/comments/:id", authenticateToken, forumController.deleteComment);
router.post("/posts/:id/like", authenticateToken, forumController.likePost);
export = router;
