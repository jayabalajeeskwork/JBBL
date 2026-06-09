require('dotenv').config();
const express = require('express');
const path = require('path');
const xss = require('xss-clean');
const compression = require('compression');
// const helmet = require('helmet');

const app = express();
const env = process.env;
app.use(express.static('dist'))
app.use(xss());
app.use(compression());
// app.use(helmet());

app.get('*', (req, res, next) => {
    res.sendFile(path.join(__dirname + '/dist/index.html'));
})

app.set('port', env.PORT || 8080);
app.listen(app.get('port'), () => {
  console.log('App is running at http://localhost:%d in %s mode', app.get('port'), app.get('env'));
});

// app.listen(8080, () => console.log('Example app listening on port 3000!'))
