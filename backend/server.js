require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/db');

const start = async () => {
  try {
    await connectDB();
    app.listen(process.env.PORT || 5000, () => console.log(`Server draait op poort ${process.env.PORT || 5000}`));
  } catch (err) {
    console.error('Kon server niet starten:', err.message);
    process.exit(1);
  }
};

start();
