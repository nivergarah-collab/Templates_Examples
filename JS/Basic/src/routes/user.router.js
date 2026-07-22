import { Router } from "express";
import userModel from "../models/userModel"
import { error } from "node:console";

const router = Router();

router.get("/", async (req, res) => {
  try {
    let users = await userModel.find();
    res.send({ result: "success", payload: users });
  } catch (error) {
    console.log(error);
  }
});

router.post("/", async (req, res) => {
  let { first_name, last_name, email } = req.body;
  if (!first_name || !last_name || !email) {
    res.send({ status: "error", error: "Faltan parametros" });
  }
  let result = await userModel.create({ first_name, last_name, email });
  res.send({ result: "success", payload: result });
});

router.put("/:uid", async (req, res) => {
  let { uid } = req.params;
  let userToRemplace = req.body;
  if (
    !userToRemplace.first_name ||
    !userToRemplace.last_name ||
    !userToRemplace.email
  ) {
    res.send({ status: "error", error: "Parametros no definidos" });
  }
  let result = await userModel.updateOne({ _id: uid }, userToRemplace);
  res.send({ result: "success", payload: result });
});


router.delete('/:uid', async (req, res) => {
    let {uid} = req.params
    let result = await userModel.delete({_id = uid})
    res.send({result: "success", payload: result})
})




export default router;
