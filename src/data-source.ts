import "reflect-metadata";
import {DataSource} from "typeorm";
import {config} from "./config/config.js";
import {User} from "./modules/user/user.entity.js";
import {UserSession} from "./modules/auth/user-session.entity.js";
import {FileEntity} from "./modules/files/file.entity.js";

export const AppDataSource = new DataSource({
  type: "mysql",
  host: config.db.host,
  port: config.db.port,
  username: config.db.username,
  password: config.db.password,
  database: config.db.database,
  entities: [User, UserSession, FileEntity],
  synchronize: true,
});
