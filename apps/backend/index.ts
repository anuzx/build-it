import express from "express";
import cors from "cors"
const app = express();

app.use(express.json());
app.use(cors())

import messageRouter from "./routes/message.route";

app.use("/api/conversation", messageRouter);

app.listen(3000, () => console.log("server started ...."));
