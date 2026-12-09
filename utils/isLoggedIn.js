import jwt from "jsonwebtoken"
import {config} from "dotenv"
export default async function (req, res, next) {
    const token = req.headers.authorization.split(" ")[1]

    try{
        const decodedToken = jwt.verify(token, process.env.SECRET_KEY)
        const userId = decodedToken.userId

        const user = await db.select({
            id: userTable.id,
        }).from(userTable).where(eq(userTable.id, userId))
        if(user.length === 0){
            throw new Error("User not found.")
        }

        res.locals.id = userId
        next()

    }
    catch (error){
        res.status(401).json({message: "Not authorized."})
    }
}