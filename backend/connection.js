const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI || 'mongodb+srv://aleenapb785:aleena@cluster0.fg24emd.mongodb.net/exam?retryWrites=true&w=majority&appName=Cluster0');
    console.log('MongoDB Connection Successful:');
    return conn;
  } catch (error) {
    console.error('MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
