const mongoose = require('mongoose');
const Subscription = require('./Model/Subscription');
const Auth = require('./Model/Auth');
const PostUsage = require('./Model/PostUsage');

async function debugSubscription() {
  try {
        // Connect to MongoDB
    await mongoose.connect('mongodb://localhost:27017/twizzle');
    console.log('✅ Connected to MongoDB');

    // Check subscriptions
    console.log('\n📊 SUBSCRIPTIONS:');
    const subscriptions = await Subscription.find({});
    console.log(`Total subscriptions: ${subscriptions.length}`);
    
    if (subscriptions.length > 0) {
      subscriptions.forEach((sub, index) => {
        console.log(`\n${index + 1}. Subscription ID: ${sub._id}`);
        console.log(`   User ID: ${sub.userId}`);
        console.log(`   Plan ID: ${sub.planId}`);
        console.log(`   Status: ${sub.status}`);
        console.log(`   Stripe Subscription ID: ${sub.stripeSubscriptionId}`);
        console.log(`   Cancel at period end: ${sub.cancelAtPeriodEnd}`);
        console.log(`   Created: ${sub.createdAt}`);
      });
    }

    // Check users with Stripe customer IDs
    console.log('\n👥 USERS WITH STRIPE CUSTOMER ID:');
    const usersWithStripe = await Auth.find({ stripeCustomerId: { $exists: true, $ne: null } });
    console.log(`Total users with Stripe customer ID: ${usersWithStripe.length}`);
    
    if (usersWithStripe.length > 0) {
      usersWithStripe.forEach((user, index) => {
        console.log(`\n${index + 1}. User ID: ${user._id}`);
        console.log(`   Username: ${user.userName}`);
        console.log(`   Stripe Customer ID: ${user.stripeCustomerId}`);
      });
    }

    // Check post usage
    console.log('\n📝 POST USAGE:');
    const postUsage = await PostUsage.find({});
    console.log(`Total post usage records: ${postUsage.length}`);
    
    if (postUsage.length > 0) {
      postUsage.forEach((usage, index) => {
        console.log(`\n${index + 1}. User ID: ${usage.userId}`);
        console.log(`   Platform: ${usage.platform}`);
        console.log(`   Month: ${usage.month} ${usage.year}`);
        console.log(`   Post Count: ${usage.postCount}`);
      });
    }

    // Check for orphaned subscriptions (subscriptions without users)
    console.log('\n🔍 ORPHANED SUBSCRIPTIONS:');
    const orphanedSubs = [];
    for (const sub of subscriptions) {
      const user = await Auth.findById(sub.userId);
      if (!user) {
        orphanedSubs.push(sub);
      }
    }
    
    if (orphanedSubs.length > 0) {
      console.log(`Found ${orphanedSubs.length} orphaned subscriptions:`);
      orphanedSubs.forEach((sub, index) => {
        console.log(`\n${index + 1}. Subscription ID: ${sub._id}`);
        console.log(`   User ID: ${sub.userId} (NOT FOUND)`);
        console.log(`   Plan ID: ${sub.planId}`);
      });
    } else {
      console.log('✅ No orphaned subscriptions found');
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

debugSubscription();
