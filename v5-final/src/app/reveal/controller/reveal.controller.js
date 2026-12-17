import * as revealService from "../service/reveal.service.js";
import { validateBody } from "../../../common/validation/validation.js";
import { respondRevealDTO, listRevealDTO } from "../dto/reveal.dto.js";

export async function requestSenderIdentity(req, res, next) {
    try {
        const request = await revealService.requestSenderIdentity(
            req.user,
            req.params.messageId,
        );
        res.status(201).json({
            message: "Reveal request sent successfully",
            success: true,
            data: request,
        });
    } catch (error) {
        next(error);
    }
}

export async function getMyRevealRequests(req, res, next) {
    try {
        const data = validateBody(listRevealDTO, req.query);
        const requests = await revealService.getMyRevealRequests(
            req.user,
            data.status,
        );
        res.status(200).json({
            message: "Reveal requests fetched successfully",
            success: true,
            data: requests,
        });
    } catch (error) {
        next(error);
    }
}

export async function respondToRevealRequest(req, res, next) {
    try {
        const data = validateBody(respondRevealDTO, req.body);
        const request = await revealService.respondToRevealRequest(
            req.user,
            req.params.requestId,
            data.action,
        );
        res.status(200).json({
            message: "Reveal request updated successfully",
            success: true,
            data: request,
        });
    } catch (error) {
        next(error);
    }
}
