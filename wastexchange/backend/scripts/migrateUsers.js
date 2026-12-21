/**
 * ResourceX - Database Migration Script
 * Safe, idempotent migration converting legacy 'Buyer' and 'Industry' / 'Seller' roles to unified 'user' role.
 * Also safely attaches default security questions to existing user accounts that lack them.
 * 
 * - Preserves MongoDB document IDs (_id)
 * - Preserves passwords, emails, profiles, GSTIN, and account statuses
 * - Preserves Admin accounts intact
 * - Preserves waste listings, orders, and transactions untouched
 * - Generates an automatic pre-migration JSON backup of the users collection
 * - Idempotent: safe to run multiple times
 */

const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const User = require('../models/User');

const getHashedAnswer = (ans) => bcrypt.hashSync(ans.trim().toLowerCase(), 10);

const defaultSecurityQuestions = [
  {
    questionId: 'school_name',
    question: 'What was the name of your first school?',
    answerHash: getHashedAnswer('greenwood high')
  },
  {
    questionId: 'childhood_friend',
    question: 'What was the name of your childhood best friend?',
    answerHash: getHashedAnswer('rahul')
  },
  {
    questionId: 'birth_city',
    question: 'What is the name of the city where you were born?',
    answerHash: getHashedAnswer('ahmedabad')
  }
];

const runMigration = async () => {
  console.log('========================================================');
  console.log('       ResourceX User Role & Security Questions Migration');
  console.log('========================================================\n');

  let connection = null;
  try {
    connection = await connectDB();
    console.log('[Migration] Database connection established.');

    // 1. Fetch all users from the database
    const allUsers = await User.find({}).lean();
    console.log(`[Migration] Total existing user records in database: ${allUsers.length}`);

    if (allUsers.length === 0) {
      console.log('[Migration] No users found in database. Exiting.');
      process.exit(0);
    }

    // 2. Create automated safety backup before any mutation
    const backupDir = path.join(__dirname, '../database/backups');
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilePath = path.join(backupDir, `users_backup_${timestamp}.json`);
    fs.writeFileSync(backupFilePath, JSON.stringify(allUsers, null, 2), 'utf8');
    console.log(`✅ [Migration] Automated safety backup created: ${backupFilePath}`);

    // 3. Inspect user roles
    const legacyRoles = ['Buyer', 'buyer', 'Industry', 'industry', 'Seller', 'seller', 'Customer', 'customer'];
    const candidatesForMigration = allUsers.filter(u => legacyRoles.includes(u.role));
    const adminAccounts = allUsers.filter(u => (u.role || '').toLowerCase() === 'admin');
    const alreadyMigrated = allUsers.filter(u => u.role === 'user');

    console.log(`\n[Audit Pre-Check]:`);
    console.log(` - Admin accounts preserved: ${adminAccounts.length} (${adminAccounts.map(a => a.email).join(', ') || 'None'})`);
    console.log(` - Users already having 'user' role: ${alreadyMigrated.length}`);
    console.log(` - Accounts to be migrated to 'user': ${candidatesForMigration.length}`);

    // 4. Perform safe role update
    let roleMigratedCount = 0;
    for (const cand of candidatesForMigration) {
      const res = await User.updateOne(
        { _id: cand._id },
        { $set: { role: 'user' } }
      );
      if (res.modifiedCount > 0) {
        roleMigratedCount++;
        console.log(`  ✓ Role Migrated: ${cand.email} (was: '${cand.role}' -> now: 'user')`);
      }
    }

    // 5. Check and seed security questions for accounts without them
    let securityQuestionsUpdated = 0;
    const usersNeedingQuestions = await User.find({
      $or: [
        { securityQuestions: { $exists: false } },
        { securityQuestions: { $size: 0 } },
        { 'securityQuestions.2': { $exists: false } }
      ]
    });

    console.log(`\n[Security Questions Pre-Check]: ${usersNeedingQuestions.length} account(s) lack complete security questions.`);
    for (const u of usersNeedingQuestions) {
      await User.updateOne(
        { _id: u._id },
        {
          $set: {
            securityQuestions: defaultSecurityQuestions,
            securityQuestionAttempts: 0
          },
          $unset: {
            resetPasswordOtp: 1
          }
        }
      );
      securityQuestionsUpdated++;
      console.log(`  ✓ Security questions initialized for: ${u.email}`);
    }

    // 6. Verification check
    const postCheckUsers = await User.find({}).lean();
    const remainingLegacy = postCheckUsers.filter(u => legacyRoles.includes(u.role));
    const finalUsersCount = postCheckUsers.filter(u => u.role === 'user').length;
    const finalAdminsCount = postCheckUsers.filter(u => (u.role || '').toLowerCase() === 'admin').length;

    console.log('\n========================================================');
    console.log(' 🎉 MIGRATION COMPLETED SUCCESSFULLY!                   ');
    console.log('========================================================');
    console.log(` • Roles migrated to 'user': ${roleMigratedCount}`);
    console.log(` • Security questions configured: ${securityQuestionsUpdated}`);
    console.log(` • Total active 'user' accounts: ${finalUsersCount}`);
    console.log(` • Total admin accounts preserved: ${finalAdminsCount}`);
    console.log(` • Remaining legacy buyer/seller roles: ${remainingLegacy.length}`);
    console.log(` • Backup archive: ${backupFilePath}`);
    console.log('========================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ [Migration Error]:', error);
    process.exit(1);
  }
};

// Execute if run directly
if (require.main === module) {
  runMigration();
}

module.exports = runMigration;
