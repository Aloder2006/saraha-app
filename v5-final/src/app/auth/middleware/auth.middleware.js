import jwt from "jsonwebtoken";
import { isValidObjectId } from "mongoose";
import { User } from "../../user/model/user.model.js";
import * as authErrors from "../errors.js";
import * as userErrors from "../../user/errors.js";

function getToken(req) {
    const header = req.headers.authorization;
    if (header && header.startsWith("Bearer ")) {
        return header.split(" ")[1];
    }
    const cookies = req.headers.cookie;
    if (!cookies) return null;
    const cookie = cookies.split(";").find((item) => item.trim().startsWith("access_token="));
    if (!cookie) return null;
    return decodeURIComponent(cookie.trim().slice("access_token=".length));
}

export async function isAuthenticated(req, res, next) {
    try {
        const token = getToken(req);
        if (!token) throw authErrors.notAuthenticated;

        let payload;
        try {
            payload = jwt.verify(token, process.env.JWT_SECRET);
        } catch (error) {
            throw authErrors.invalidToken;
        }

        if (!isValidObjectId(payload.id)) throw authErrors.invalidToken;

        const user = await User.findOne({ _id: payload.id, isDeleted: false });
        if (!user) throw userErrors.userNotExist;

        req.user = user;
        next();
    } catch (error) {
        next(error);
    }
}
