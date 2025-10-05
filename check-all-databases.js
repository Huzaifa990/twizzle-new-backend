const mongoose = require('mongoose');

async function checkAllDatabases() {
  try {
    // Connect to MongoDB without specifying database
    await mongoose.connect('mongodb://localhost:27017');
    console.log('✅ Connected to MongoDB');

    // Get all databases
    const adminDb = mongoose.connection.db.admin();
    const dbs = await adminDb.listDatabases();
    
    console.log('\n📊 ALL DATABASES:');
    dbs.databases.forEach((db, index) => {
      console.log(`${index + 1}. ${db.name} (${db.sizeOnDisk} bytes)`);
    });

    // Check each database for collections
    for (const dbInfo of dbs.databases) {
      if (dbInfo.name !== 'admin' && dbInfo.name !== 'local') {
        console.log(`\n🔍 Database: ${dbInfo.name}`);
        
        // Connect to this specific database
        const dbConnection = mongoose.connection.client.db(dbInfo.name);
        const collections = await dbConnection.listCollections().toArray();
        
        console.log(`   Collections: ${collections.length}`);
        collections.forEach(collection => {
          console.log(`     - ${collection.name}`);
        });
        
        // Check for subscription-related collections
        const subscriptionCollections = collections.filter(c => 
          c.name.toLowerCase().includes('subscription') || 
          c.name.toLowerCase().includes('auth') ||
          c.name.toLowerCase().includes('user')
        );
        
        if (subscriptionCollections.length > 0) {
          console.log(`   📋 Subscription-related collections:`);
          for (const collection of subscriptionCollections) {
            const count = await dbConnection.collection(collection.name).countDocuments();
            console.log(`     - ${collection.name}: ${count} documents`);
            
            if (count > 0) {
              const sample = await dbConnection.collection(collection.name).findOne();
              console.log(`       Sample keys: ${Object.keys(sample).join(', ')}`);
            }
          }
        }
      }
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

checkAllDatabases();
