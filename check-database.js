const mongoose = require('mongoose');

async function checkDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/twizzle');
    console.log('✅ Connected to MongoDB');

    // Get all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    console.log('\n📊 ALL COLLECTIONS:');
    collections.forEach((collection, index) => {
      console.log(`${index + 1}. ${collection.name}`);
    });

    // Check each collection for data
    for (const collection of collections) {
      console.log(`\n🔍 Collection: ${collection.name}`);
      const count = await mongoose.connection.db.collection(collection.name).countDocuments();
      console.log(`   Documents: ${count}`);
      
      if (count > 0) {
        const sample = await mongoose.connection.db.collection(collection.name).findOne();
        console.log(`   Sample document keys: ${Object.keys(sample).join(', ')}`);
      }
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

checkDatabase();
