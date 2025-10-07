import { reserveSeat } from '../reserve/reserve';
import { Config } from '../config/config';
import express from 'express';
import { Database } from '../db/db';


export class App {
    app = express()
    private db: Database
    private config: Config
    constructor(config: Config) {
        this.config = config
        this.db = new Database(config)
        this.db.migrate()
    }

    runServer() {
        this.app.use(express.json())
        this.app.post("/api/bookings/reserve", reserveSeat(this.db))
        this.app.get('/', (req, res) => {
            res.send("ok")
        })
        this.app.listen(3000, () => console.log(`server is running on port ${this.config.PORT}`))
    }
}

