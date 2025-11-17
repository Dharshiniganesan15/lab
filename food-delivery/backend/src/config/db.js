import mongoose from "mongoose";

export async function connectDb() {
  const mongoUri =
    process.env.MONGODB_URI || "mongodb://localhost:27017/food_delivery";
  mongoose.set("strictQuery", true);
  await mongoose.connect(mongoUri, { autoIndex: true });
  return mongoose.connection;
}
