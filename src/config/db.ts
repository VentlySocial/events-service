import { Sequelize } from 'sequelize';
import config from './config';
let sequelize: Sequelize;

console.log(process.env.env);

if (process.env.env === 'local') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite'
  });

  sequelize.sync({force: true});
}
else {
  const rdsCredentials = JSON.parse(process.env.rds_credentials || '{}');

  sequelize = new Sequelize({
    dialect: 'mysql',
    host: process.env.rds_host || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    username: rdsCredentials.username,
    password: rdsCredentials.password,
    database: "events-service"
  });

}



export default sequelize;
