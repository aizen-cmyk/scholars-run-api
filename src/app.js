// Builds the Express app. Does NOT start listening - server.js does that.
const express = require('express');
const morgan = require('morgan');
const cors = require('cors');
const helmet = require('helmet');
const env = require('./config/env');
const routes = require('./routes');
const notFound = require('./middlewares/not-found');
const errorHandler = require('./middlewares/error-handler');

const app = express();

// Middleware runs in this order for every request.
app.set('trust proxy', 1);                                        // 0. trust reverse proxy
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } })); // 1. security headers
app.use(cors({                                                    // 2. CORS allow-list
  origin: (origin, done) => done(null, !origin || env.corsOrigins.includes(origin))
}));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));     // 3. one log line per request
app.use(express.json());                                         // 4. turn the JSON body into req.body

// Hub Contract: every endpoint lives under /api/v1
app.use('/api/v1', routes);                                      // 5. the routes

app.use(notFound);                                               // 6. no route matched
app.use(errorHandler);                                           // 7. something was thrown

module.exports = app;
