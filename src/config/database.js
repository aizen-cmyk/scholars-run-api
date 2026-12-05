const env = require('./env');

const baseConfig = {
  dialect: 'postgres',
  logging: false,
};

if (process.env.DATABASE_URL) {
  baseConfig.dialectOptions = process.env.DB_SSL === 'true'
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {};
}

const local = {
  ...baseConfig,
  username: env.database.user,
  password: env.database.password,
  database: env.database.name,
  host: env.database.host,
  port: env.database.port,
  seederStorage: 'sequelize',
};

module.exports = {
  development: local,
  test: local,
  production: process.env.DATABASE_URL
    ? {
        ...baseConfig,
        use_env_variable: 'DATABASE_URL',
        seederStorage: 'sequelize',
      }
    : local,
};
