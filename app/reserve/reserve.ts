import { Database } from "app/db/db";
import { Request, Response } from "express";

export function reserveSeat(db: Database) {
    return async (req: Request, res: Response) => {
        if (!validate(req.body)) {
            res.status(400).json({ success: false, error: "Bad request"})
            return
        }
        const {user_id, event_id} = req.body
        try {
            const {total_seats, booked_seats} = await db.getCurrentAndTotalSeats(event_id)
            if (booked_seats >= total_seats) {
                throw new Error("Sold out!")
            }
            await db.reserveSeat(user_id, event_id)
            res.json({
                success: true
            })
        } catch(e) {
            res.status(400).json({
                success: false,
                error: `${e}`
            })
        }
    }
}

function validate(body: any): boolean {
    if (!body) {
        return false
    }
    const {user_id, event_id} = body
    if (typeof user_id != 'string' || typeof event_id != 'number') {
        return false
    }
    if ((event_id-event_id) !== 0) {
        return false
    }
    return true
} 