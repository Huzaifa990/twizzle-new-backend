const mongoose = require('mongoose');
const Subscription = require('./Model/Subscription');
const Auth = require('./Model/Auth');

// Connect to MongoDB (update with your connection string)
mongoose.connect('mongodb://localhost:27017/twizzle', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function testSubscriptionData() {
  try {
    console.log('🔍 Checking subscription data in database...\n');

    // Check all subscriptions
    const subscriptions = await Subscription.find({});
    console.log(`📊 Total subscriptions found: ${subscriptions.length}`);

    if (subscriptions.length > 0) {
      console.log('\n📋 Subscription Details:');
      subscriptions.forEach((sub, index) => {
        console.log(`\n${index + 1}. Subscription ID: ${sub._id}`);
        console.log(`   User ID: ${sub.userId}`);
        console.log(`   Plan: ${sub.planId}`);
        console.log(`   Status: ${sub.status}`);
        console.log(`   Stripe Customer ID: ${sub.stripeCustomerId}`);
        console.log(`   Stripe Subscription ID: ${sub.stripeSubscriptionId}`);
        console.log(`   Created: ${sub.createdAt}`);
        console.log(`   Current Period End: ${sub.currentPeriodEnd}`);
      });
    }

    // Check users with stripeCustomerId
    const usersWithStripe = await Auth.find({ stripeCustomerId: { $exists: true, $ne: null } });
    console.log(`\n👥 Users with Stripe Customer ID: ${usersWithStripe.length}`);

    if (usersWithStripe.length > 0) {
      console.log('\n👤 User Details:');
      usersWithStripe.forEach((user, index) => {
        console.log(`\n${index + 1}. User: ${user.userName} (${user.email})`);
        console.log(`   Stripe Customer ID: ${user.stripeCustomerId}`);
      });
    }

    console.log('\n✅ Database check completed!');

  } catch (error) {
    console.error('❌ Error checking database:', error);
  } finally {
    mongoose.connection.close();
  }
}

testSubscriptionData();
