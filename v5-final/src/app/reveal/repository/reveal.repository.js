import { RevealRequest } from "../model/reveal.model.js";

export async function createRevealRequest(revealData) {
    return await RevealRequest.create(revealData);
}

export async function getRevealRequestByMessage(messageId) {
    return await RevealRequest.findOne({ message: messageId });
}

export async function getRevealRequestById(requestId) {
    return await RevealRequest.findOne({ _id: requestId })
        .populate("message", "content")
        .populate("receiver", "name email");
}

export async function getRevealRequestsBySender(senderId, status) {
    const filter = { sender: senderId };
    if (status) filter.status = status;

    return await RevealRequest.find(filter)
        .sort({ createdAt: -1 })
        .populate("message", "content")
        .populate("receiver", "name email");
}

export async function updateRevealRequest(requestId, updatedData) {
    return await RevealRequest.findOneAndUpdate(
        { _id: requestId },
        updatedData,
        { returnDocument: "after" },
    );
}
