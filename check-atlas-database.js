const mongoose = require('mongoose');
const Subscription = require('./Model/Subscription');
const Auth = require('./Model/Auth');
const PostUsage = require('./Model/PostUsage');

async function checkAtlasDatabase() {
  try {
    // Connect to Atlas database
    await mongoose.connect(
      "mongodb+srv://amaurysbiz9519:cHeAHL51HlX0zIrS@cluster0.hgiak.mongodb.net/Twizzle?retryWrites=true&w=majority"
    );
    console.log('✅ Connected to Atlas Database');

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

    // Check all users
    console.log('\n👤 ALL USERS:');
    const allUsers = await Auth.find({});
    console.log(`Total users: ${allUsers.length}`);
    
    if (allUsers.length > 0) {
      allUsers.forEach((user, index) => {
        console.log(`\n${index + 1}. User ID: ${user._id}`);
        console.log(`   Username: ${user.userName}`);
        console.log(`   Email: ${user.email}`);
        console.log(`   Stripe Customer ID: ${user.stripeCustomerId || 'None'}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from Atlas Database');
  }
}

checkAtlasDatabase();
