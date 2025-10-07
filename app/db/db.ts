import { Config } from "../config/config";
import { readFile } from "fs/promises";
import Redis from "ioredis";
import { Pool } from "pg";

export class Database {
    private config
    private redis
    private pool
    constructor(config: Config) {
        this.config = config
        const dbConfig = {
            user: config.DB_USER,
            host: config.DB_HOST,
            database: config.DB_NAME,
            password: config.DB_PASSWORD,
            port: config.DB_PORT,
        }
        this.pool = new Pool(dbConfig)
        this.redis = new Redis()
        this.pool.connect()
    }
    async migrate() {
        try {
            const file = (await readFile("./app/migrations/migrations.sql")).toString()
            this.pool.query(file).catch(e => {
                console.log(`cannot migrate database due to ${e} error`)
                process.exit(1)
            })
        } catch (e) {
            console.log(`cannot open migrations.sql due to ${e} error`)
            process.exit(1)
        }
    }
    async reserveSeat(userid: number, eventid: number): Promise<number> {
        try {
            const result = await this.pool.query(`INSERT INTO bookings (user_id, event_id) VALUES ($1, $2) RETURNING id`, [userid, eventid])
            this.updateCache(eventid)
            return result.rows[0] as number
        } catch (e) {
            if (`${e}`.includes("duplicate")) {
                throw new Error("this user has already taken a seat!")
            } else {
                console.log(`unknown error in reserveSeat ${e}`)
                throw new Error("unknown error")
            }
        }

    }
    async getCurrentAndTotalSeats(eventid: number) {
        try {
            const cacheResult = await this.getCache(eventid)
            if (cacheResult != null) {
                return cacheResult
            }
            const result = await this.pool.query(`SELECT e.total_seats AS total_seats,COUNT(b.id) AS booked_seats FROM events e
            LEFT JOIN bookings b ON e.id = b.event_id
            WHERE e.id = $1 
            GROUP BY e.total_seats`, [eventid])
            if (result.rowCount == 0) {
                throw new Error("no such event exists!")
            }
            const row = result.rows[0]
            const seatInfo = {
                total_seats: +row.total_seats,
                booked_seats: +row.booked_seats
            }
            
            this.cacheResult(eventid, seatInfo.total_seats, seatInfo.booked_seats)
            return seatInfo
        } catch (e) {
            if (`${e}`.includes("exists!")) {
                throw e
            } else {
                console.log(`unknown error in getCurrentAndTotalSeats ${e}`)
                throw new Error("unknown error")
            }
        }
    }
    private cacheResult(eventid: number, total_seats: number, booked_seats: number) {
        this.redis.set(`total:${eventid}`, total_seats)
        this.redis.set(`booked:${eventid}`, booked_seats)
    }
    private async getCache(eventid: number) {
        const total_query = this.redis.get(`total:${eventid}`)
        const booked_query = this.redis.get(`booked:${eventid}`)
        const total_seats = await total_query
        const booked_seats = await booked_query

        if (booked_seats != null && total_seats != null) {
            return {
                total_seats: +total_seats,
                booked_seats: +booked_seats
            }
        } else return null
    }

    private async updateCache(eventid: number) {
       this.redis.incr(`booked:${eventid}`)
    } 
}