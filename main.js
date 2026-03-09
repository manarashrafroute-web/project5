// ESC6

import express from "express"
import fs from "fs/promises"


const app = express()
const PORT = 3000

/**
 * add user 
 * update user 
 * delete user 
 * get user
 * get all users
 * 
 */


app.use(express.json())


async function readData() {
    try {
        const data = await fs.readFile("users.json", { encoding: "utf-8" })
        return JSON.parse(data)
    } catch (error) {
        if (error.code === "ENOENT") {
            return []
        }
    }
}


async function writeData(users) {
    await fs.writeFile("users.json", JSON.stringify(users), "utf-8")
}



app.post("/addUsesr", async (req, res) => {
    try {
        const { name, email, age } = req.body;
        if (!name || !age || !email) {
            return res.status(400).json({ message: "data is required " })
        }
        const users = await readData()
        const emailExists = users.some(user => user.email === email)
        if (emailExists) {
            return res.status(409).json({ message: "email already exists..... " })
        }

        const newUser = {
            id: Date.now(),
            name,
            age,
            email
        }

        users.push(newUser)
        await writeData(users)
        return res.status(201).json({ message: "users created successfly......." })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})




app.patch("/updateUser/:id", async (req, res) => { // query --------- params
    try {
        const { id } = req.params
        const { name, email, age } = req.body;
        const users = await readData()
        const userIndex = users.findIndex(user => user.id == id) // -1

        if (userIndex == -1) {
            return res.status(404).json({ message: "user not found ......." })
        }

        if (name) users[userIndex].name = name
        if (age) users[userIndex].age = age
        if (email) {
            const emailExists = users.some(user => user.email === email)
            if (emailExists) {
                return res.status(409).json({ message: "email already exists..... " })
            }
            users[userIndex].email = email
        }

        await writeData(users)
        return res.status(200).json({ message: "user updtaed successfly......." })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})

app.delete("/deleteUser/:id", async (req, res) => { // query --------- params
    try {
        const { id } = req.params

        const users = await readData()
        const userIndex = users.findIndex(user => user.id == id) // -1

        if (userIndex == -1) {
            return res.status(404).json({ message: "user not found ......." })
        }
        const deleteUser = users.splice(userIndex, 1) // 
        await writeData(users)
        return res.status(200).json({ message: "user deleted successfly......." })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})



app.get("/allUsers", async (req, res) => { // query --------- params
    try {

        const users = await readData()

        return res.status(200).json({ message: "users", users })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})


app.get("/getUser/:id", async (req, res) => { // query --------- params
    try {
        const { id } = req.params

        const users = await readData()
        const user = users.find(user => user.id == id) // -1 // 2

        if (!user) {
            return res.status(404).json({ message: "user not found ......." })
        }

        return res.status(200).json({ message: "success", user })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})


// get user by name // manar name =query  


app.get("/getUserByName", async (req, res) => { // query --------- params
    try {
        const { name } = req.query
        if (!name) {
            return res.status(404).json({ message: "name is required" })
        }
        const users = await readData()
        const filterByName = users.filter(user =>
            user.name.toLowerCase().includes(name.toLocaleLowerCase()) // MANAR
        )

        return res.status(200).json({ message: "success", filterByName })
    } catch (error) {
        return res.status(500).json({ message: error.message })
    }

})



app.listen(PORT, () => {
    console.log(`server is running at port ${PORT}`);

})