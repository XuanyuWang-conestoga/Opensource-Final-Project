import express from "express";
import { authenticateToken, authorizeSuperUser } from '../middleware/authentication';
import userController from '../../../controllers/user';

const router = express.Router();

router.post("/create", userController.createUser);
router.post("/loginJwt", userController.loginJwt);
router.get("/all", authenticateToken, authorizeSuperUser, userController.getAllUsers);
router.post("/checkUserAuthenticated", authenticateToken, userController.checkUserAuthenticated);
router.post("/token", userController.refreshToken);
router.delete("/logout", authenticateToken, userController.logout);

export = router;


