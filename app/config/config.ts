import { readFileSync } from "fs"

type JsType = 
  | "string"
  | "number"
  | "boolean"
  | "object"
  | "null"
  | "undefined"
  | "symbol"

export class Config {
    constructor() {
        // assigning default values
        this.PORT = 3000
        this.DB_HOST = "localhost"
        this.DB_USER = "postgres"
        this.DB_NAME = "reserving"
        this.DB_PASSWORD = "root"
        this.DB_PORT = 5432
    }
    readCfg(path: string) {
        try {
            this.readAndAssignCfg(path)
        } catch(e) {
            console.log(`cannot read config file (located at ${path}). falling back to default config`)
        }
    }
    readAndAssignCfg(path: string) {
        const cfgFile = (readFileSync(path)).toString()
        const config = JSON.parse(cfgFile)

        if (this.isValidProperty(config.PORT, 'number')) {
            this.PORT = config.PORT
        }
        if (this.isValidProperty(config.DB_HOST, 'string')) {
            this.DB_HOST = config.DB_HOST
        }
        if (this.isValidProperty(config.DB_USER, 'string')) {
            this.DB_USER = config.DB_USER
        }
        if (this.isValidProperty(config.DB_NAME, 'string')) {
            this.DB_NAME = config.DB_NAME
        }
        if (this.isValidProperty(config.DB_PASSWORD, 'string')) {
            this.DB_PASSWORD = config.DB_PASSWORD
        }
        if (this.isValidProperty(config.DB_PORT, 'number')) {
            this.DB_PORT = config.DB_PORT
        }
    }
    private isValidProperty(property: any, assertedType: JsType) {
        return (property != null && typeof property == assertedType) 
    }

    PORT: number
    DB_USER: string
    DB_HOST: string
    DB_NAME: string
    DB_PASSWORD: string
    DB_PORT: number
}