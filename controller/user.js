import { Router } from "express"
import * as z from "zod"
import db from "../src/db/index.js"
import { userTable } from "../src/db/schema.ts"
import { eq } from "drizzle-orm"
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import { config } from "dotenv"

config()

const router = Router()

router.post("/register", async function (req, res)  {
    const userRegisterSchema = z.object({
        firstname: z.string().min(3),
        lastname: z.string().min(3),
        email: z.email(),
        password: z.string().min(8),
    })
    const userRegisterResult = userRegisterSchema.safeParse(req.body)
    if(!userRegisterResult.success){
        return res.status(400).json({
            message: "Invalid user data.",
        })
    }
    try {
        const user = await db.select().from(userTable).where(eq(userTable.email, userRegisterResult.data.email))
        if (user.length !== 0){
            return res.status(400).json({
                message: "Email already in use.",
            })
        }
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(
            userRegisterResult.data.password, salt
        )

        await db.insert(userTable).values({
            email: userRegisterResult.data.email,
            firstname: userRegisterResult.data.firstname,
            lastname: userRegisterResult.data.lastname,
            password: hashedPassword,
        })
        res.json({
            message: "User registered successfully.",
        })
    } catch(error) {
        console.error(error)
        res.status(500).json({
            message: "Server error, please try again later."
        })
    }
})
router.post("/login", async function (req, res) {
    const userLoginSchema = z.object({
        email: z.email(),
        password: z.string(),
    })
    const userLoginResult = userLoginSchema.safeParse(req.body)
    if (!userLoginResult.success){
        res.status(400).json({
            message: "Invalid user data.",
        })
    }
    try {
        const user = await db.select({
            id: userTable.id,
            password: userTable.password,       
        }).from(userTable).where(eq(userTable.email, userLoginResult.data.email))
        
        if(user.length === 0){
            return res.status(401).json({
                message: "Invalid email or password."
            })
        }
        const isPasswordCorrect = await bcrypt.compare(
            userLoginResult.data.password,
            user[0].password
        )
        if(!isPasswordCorrect){
            res.status(401).json({
                message: "Invalid email or password."
            })
        }
        const jwtToken = jwt.sign({
            userId: user[0].id,}, process.env.SECRET_KEY, {expiresIn: "2h"
        })
        res.json({
            message: "Login successfully.",
            token: jwtToken
        })
    }catch(error) {
        console.error(error)
        res.status(500).json({
            message: "Server error, please try again later."
        })
    }
})
export default router