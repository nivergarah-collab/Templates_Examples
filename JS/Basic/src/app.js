import express, { json, urlencoded } from "express";
import mongoose from "mongoose";
import userRouter from "./routes/user.router"
//import { error } from "node:console";

const app = express();
const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(urlencoded({ extended: true }));
app.use('/api/users', userRouter)

mongoose
  .connect("coneccion+srv//TIPO-Url-Connection")
  .then(() => {
    console.log("Conectado a la base de datos");
  })
  .catch((error) => console.error("Error en la coneccion", error));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
