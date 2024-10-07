import { Sequelize } from 'sequelize';
import config from './config';
let sequelize: Sequelize;

if (process.env.env === 'local') {
  sequelize = new Sequelize({
    dialect: "mysql",
    host: 'localhost',
    port: 3306,
    username: 'root',
    password: 'root',
    database: 'events-service'
  });

  sequelize.sync();
}
else {
  const rdsCredentials = JSON.parse(process.env.rds_credentials || '{}');

  sequelize = new Sequelize({
    dialect: "mysql",
    host: process.env.rds_host || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: rdsCredentials.username,
    password: rdsCredentials.password,
    database: "events-service"
  });

}



export default sequelize;
