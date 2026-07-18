import { Router } from "express";
import { sendMessage } from "../controllers/message.controller";

const router = Router();

router.route("/").post(sendMessage);

export default router;
