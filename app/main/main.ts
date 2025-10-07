import { App } from "../api/api";
import { Config } from "../config/config";
const config = new Config()
config.readCfg("./config/config.json")

const app = new App(config)
app.runServer()