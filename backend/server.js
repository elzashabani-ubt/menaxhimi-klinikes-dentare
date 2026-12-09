require('dotenv').config();
const app = require('./src/app');
const migrate = require('./database/migrate');

const PORT = process.env.PORT || 5000;

migrate()
  .then(() => app.listen(PORT, () => console.log(`Serveri po punon ne portin ${PORT}`)))
  .catch((err) => {
    console.error('Nuk u lidh me databazen:', err.message);
    console.error('Kontrollo MySQL dhe DB_PASSWORD te backend/.env');
    process.exit(1);
  });