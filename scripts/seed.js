require("dotenv").config();
const connectDB = require("../src/config/db");
const Video = require("../src/models/Video");
const User = require("../src/models/User");
const bcrypt = require("bcryptjs");

async function seed() {
  await connectDB();
  await Video.deleteMany({});
  await Video.insertMany([
    {
      title: "Flower – Sample Video",
      description: "A short CC0 sample clip used to demonstrate controlled downloads.",
      category: "Nature",
      duration: "0: flower sample",
      thumbnail: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?w=800",
      sourceUrl: "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4"
    },
    {
      title: "Big Buck Bunny – Sample",
      description: "A sample video entry. Replace this source with media you own or are licensed to distribute.",
      category: "Animation",
      duration: "Sample",
      thumbnail: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=800",
      sourceUrl: "https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
    }
  ]);
  const email = "demo@example.com";
  if (!await User.findOne({ email })) {
    await User.create({ name: "Demo Free User", email, passwordHash: await bcrypt.hash("DemoPass123!", 12), plan: "free" });
  }
  console.log("Seed complete. Demo login: demo@example.com / DemoPass123!");
  process.exit(0);
}
seed().catch(error => { console.error(error); process.exit(1); });
