import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const dbConnect = async () => {

  try {

    mongoose.connection.on('connected', () => {
      console.log(`Mongo Db connected Successfully`);

    })
    await mongoose.connect(process.env.MONGO_DB);



  } catch (error) {
    console.error('Failed to connect', error.message);
  }
}

export default dbConnect;
