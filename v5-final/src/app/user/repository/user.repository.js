import { User } from "../model/user.model.js";

export async function updateUserByEmail(email, updatedData){
    return await User.findOneAndUpdate(
        {email: email}, // filter
        updatedData, // updated data
        {returnDocument: "after"} // options
    )
}

export async function getUserById(id) {
    return await User.findOne({ _id: id, isDeleted: false });
}
