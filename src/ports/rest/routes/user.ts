import express from "express";
import { authenticateToken, authorizeSuperUser } from '../middleware/authentication';
import userHandler from '../../../infrastructure/userHandler';

const router = express.Router();

router.post("/create", userHandler.createUser);
router.post("/loginJwt", userHandler.loginJwt);
router.get("/all", authenticateToken, authorizeSuperUser, userHandler.getAllUsers);
router.post("/checkUserAuthenticated", authenticateToken, userHandler.checkUserAuthenticated);
router.post("/token", userHandler.refreshToken);
router.delete("/logout", authenticateToken, userHandler.logout);

export = router;
