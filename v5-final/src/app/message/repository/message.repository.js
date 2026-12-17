import { Message } from "../model/message.model.js";

export async function createMessage(messageData) {
    return await Message.create(messageData);
}

export async function getMessageById(messageId) {
    return await Message.findOne({ _id: messageId, isDeleted: false }).populate(
        "sender",
        "name email",
    );
}

export async function getMessagesByReceiver(receiverId) {
    return await Message.find({ receiver: receiverId, isDeleted: false })
        .sort({ createdAt: -1 })
        .populate("sender", "name email");
}

export async function revealMessageSender(messageId) {
    return await Message.findOneAndUpdate(
        { _id: messageId },
        { isRevealed: true },
        { returnDocument: "after" },
    );
}
