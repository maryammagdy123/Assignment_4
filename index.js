import express, { json } from "express";
import { randomUUID } from "node:crypto";
import { readFileContent, writeFileContent } from "./helpers.js";

const app = express();
const port = 3000;
const pathFile = "users.json";
app.use(json());
//getting all users
app.get("/users", async (req, res) => {
  // many ways to send response
  // res.sendFile()
  // res.json() -> best for API response
  // res.download()
  const users = await readFileContent(pathFile);
  console.log(users);
  res
    .status(200)
    .json({ message: "Users fetched successfully", data: JSON.parse(users) });
});

// adding a new user
app.post("/users", async (req, res) => {
  let user = req.body;
  const { name, email, age } = user;
  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const isUserExists = users.find((user) => user.email === email);
  if (isUserExists) {
    return res
      .status(400)
      .json({ success: false, message: "User already exists" });
  }

  users.push({ ...user, id: randomUUID() });
  writeFileContent(pathFile, JSON.stringify(users));
  res.json({
    message: "User created successfully",
    success: true,
    data: { users, addedUser: user },
  });
});

//updating a user
app.patch("/users/:id", async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const { name, email, age } = updatedData;
  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const user = users.find((user) => user.id === id);
  if (!user) {
    return res.json({ message: `User with id ${id} not found` });
  }
  if (name) user.name = name;
  if (email) user.email = email;
  if (age) user.age = age;
  // Object.assign(user, updatedData);
  await writeFileContent(pathFile, JSON.stringify(users));
  return res.json({
    message: `User with id ${id} updated successfully`,
    data: users,
    updatedUser: user,
  });
});
//get user using user name
app.get("/users/getByName", async (req, res) => {
  const { name } = req.query;
  if (!name) {
    return res.status(400).json({ message: "Please provide a name to search" });
  }

  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const user = users.find(
    (user) => user.name.toLowerCase() === name.toLowerCase()
  );
  if (!user) {
    return res
      .status(404)
      .json({ message: `User with name ${name} not found` });
  }
  return res.json({
    message: `User with name ${name} fetched successfully`,
    data: { user },
  });
});
//filtering users minimum age
app.get("/users/filter", async (req, res) => {
  // const minAge = parseInt(req.query.minAge);
  const { minAge } = req.query;
  parseInt(minAge);
  if (!minAge) {
    return res
      .status(400)
      .json({ message: "Please provide minAge to filter users" });
  }
  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const filteredUsers = users.filter((user) => user.age >= minAge);
  if (filteredUsers.length === 0) {
    return res
      .status(404)
      .json({ message: `No users found with age greater than ${minAge}` });
  }
  return res.json({
    message: `Users filtered successfully with minAge ${minAge}`,
    data: { filteredUsers },
  });
});
//deleting a user
app.delete("/users{/:id}", async (req, res) => {
  const id = req.params.id || req.body.id;
  if (!id) {
    return res
      .status(400)
      .json({ message: "Please provide user id to delete the user" });
  }
  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const userIndex = users.findIndex((user) => user.id === id);
  if (userIndex === -1) {
    return res.json({ message: `User with id ${id} not found` });
  }
  const deletedUser = users[userIndex];
  users.splice(userIndex, 1);
  writeFileContent(pathFile, JSON.stringify(users));
  return res.json({
    message: `User with id ${id} deleted successfully`,
    data: { users, deletedUser },
  });
});
//getting a user by id
app.get("/users/:id", async (req, res) => {
  const { id } = req.params;
  let users = await readFileContent(pathFile);
  users = JSON.parse(users);
  const user = users.find((user) => user.id === id);
  if (!user) {
    return res.json({ message: `User with id ${id} not found` });
  }
  return res.json({
    message: `User with id ${id} fetched successfully`,
    data: { user },
  });
});
app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
