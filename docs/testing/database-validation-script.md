# Database Schema Validation Script

**HealthYou - Database Integrity Testing**  
**Version**: 1.0  
**Date**: 2025-01-25

---

## Overview

This document provides manual validation scripts and procedures to verify the database schema integrity, data consistency, and Prisma model validation for the HealthYou application.

---

## Prerequisites

- [ ] Development environment set up
- [ ] Prisma CLI installed
- [ ] Database connection established
- [ ] Sample data available for testing

---

## 1. Prisma Schema Validation

### Script 1.1: Schema Syntax Validation
**Purpose**: Verify Prisma schema file is syntactically correct

```bash
# Navigate to project root
cd "d:\teat app 2"

# Validate Prisma schema syntax
npx prisma validate

# Expected output: "The schema is valid"
# If errors: Fix syntax issues in prisma/schema.prisma
```

**Expected Results**:
- [ ] No syntax errors in schema
- [ ] All models properly defined
- [ ] Relationships correctly specified
- [ ] Data types are valid

### Script 1.2: Schema Generation Test
**Purpose**: Verify Prisma client can be generated from schema

```bash
# Generate Prisma client
npx prisma generate

# Check for successful generation
echo "Prisma client generation completed"

# Verify generated files exist
dir node_modules\.prisma\client
```

**Expected Results**:
- [ ] Client generation completes without errors
- [ ] Generated files exist in node_modules/.prisma/client
- [ ] TypeScript types are properly generated

---

## 2. Database Connection Validation

### Script 2.1: Database Connection Test
**Purpose**: Verify database connection is working

```bash
# Test database connection
npx prisma db pull

# Expected: Schema pulled successfully or "Database is up to date"
```

**Manual Verification Steps**:
1. Check DATABASE_URL in .env file
2. Verify SQLite file exists (if using SQLite)
3. Test connection using Prisma Studio

```bash
# Open Prisma Studio to verify connection
npx prisma studio

# Should open browser with database interface
# Verify all tables are visible
```

**Expected Results**:
- [ ] Database connection successful
- [ ] Prisma Studio opens without errors
- [ ] All expected tables are visible
- [ ] Can browse table contents

### Script 2.2: Database Migration Status
**Purpose**: Verify all migrations are applied

```bash
# Check migration status
npx prisma migrate status

# Expected: "Database is up to date"
# If pending migrations: Run npx prisma migrate deploy
```

**Expected Results**:
- [ ] All migrations applied successfully
- [ ] No pending migrations
- [ ] Migration history is consistent

---

## 3. Table Structure Validation

### Script 3.1: User Table Validation
**Purpose**: Verify User model structure and constraints

**Manual SQL Verification** (using Prisma Studio or SQLite browser):
```sql
-- Check User table structure
PRAGMA table_info(User);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- username (TEXT, UNIQUE, NOT NULL)
-- password (TEXT, NOT NULL)
-- createdAt (DATETIME, NOT NULL)
-- updatedAt (DATETIME, NOT NULL)
```

**Validation Checklist**:
- [ ] User table exists
- [ ] All required columns present
- [ ] Primary key on id column
- [ ] Unique constraint on username
- [ ] NOT NULL constraints applied
- [ ] DateTime fields have proper format

### Script 3.2: UserProfile Table Validation
**Purpose**: Verify UserProfile model structure

```sql
-- Check UserProfile table structure
PRAGMA table_info(UserProfile);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- userId (INTEGER, FOREIGN KEY to User.id)
-- gender (TEXT)
-- age (INTEGER)
-- weight (REAL)
-- height (REAL)
-- activityLevel (REAL)
-- goal (TEXT)
-- targetWeight (REAL)
-- createdAt (DATETIME)
-- updatedAt (DATETIME)
```

**Validation Checklist**:
- [ ] UserProfile table exists
- [ ] Foreign key relationship to User table
- [ ] Numeric fields use appropriate data types
- [ ] Enum values properly stored
- [ ] Optional fields allow NULL

### Script 3.3: Food Table Validation
**Purpose**: Verify Food model structure

```sql
-- Check Food table structure
PRAGMA table_info(Food);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- name (TEXT, UNIQUE, NOT NULL)
-- imageUrl (TEXT, NULLABLE)
-- servingUnit (TEXT, NOT NULL)
-- calories (INTEGER, NOT NULL)
-- carbs (REAL, NOT NULL)
-- protein (REAL, NOT NULL)
-- fat (REAL, NOT NULL)
```

**Validation Checklist**:
- [ ] Food table exists
- [ ] Unique constraint on name
- [ ] Nutritional fields use REAL data type
- [ ] Required fields have NOT NULL constraints
- [ ] Optional imageUrl allows NULL

### Script 3.4: Exercise Table Validation
**Purpose**: Verify Exercise model structure

```sql
-- Check Exercise table structure
PRAGMA table_info(Exercise);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- name (TEXT, UNIQUE, NOT NULL)
-- metsValue (REAL, NOT NULL)
-- category (TEXT)
```

**Validation Checklist**:
- [ ] Exercise table exists
- [ ] Unique constraint on name
- [ ] metsValue uses REAL data type
- [ ] Category field for grouping

### Script 3.5: Log Tables Validation
**Purpose**: Verify FoodLog and ExerciseLog structures

```sql
-- Check FoodLog table structure
PRAGMA table_info(FoodLog);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- userId (INTEGER, FOREIGN KEY)
-- foodId (INTEGER, FOREIGN KEY)
-- quantity (REAL, NOT NULL)
-- mealType (TEXT)
-- date (TEXT, NOT NULL)
-- createdAt (DATETIME)

-- Check ExerciseLog table structure
PRAGMA table_info(ExerciseLog);

-- Expected columns:
-- id (INTEGER, PRIMARY KEY)
-- userId (INTEGER, FOREIGN KEY)
-- exerciseId (INTEGER, FOREIGN KEY)
-- duration (INTEGER, NOT NULL)
-- date (TEXT, NOT NULL)
-- createdAt (DATETIME)
```

**Validation Checklist**:
- [ ] Both log tables exist
- [ ] Foreign key relationships properly defined
- [ ] Date fields use consistent format
- [ ] Quantity/duration fields use appropriate types

---

## 4. Relationship Validation

### Script 4.1: Foreign Key Constraints Test
**Purpose**: Verify foreign key relationships work correctly

**Test User-UserProfile Relationship**:
```sql
-- Test valid foreign key
INSERT INTO UserProfile (userId, gender, age, weight, height, activityLevel) 
VALUES (1, 'male', 25, 70.0, 175.0, 1.375);

-- Test invalid foreign key (should fail)
INSERT INTO UserProfile (userId, gender, age, weight, height, activityLevel) 
VALUES (999, 'male', 25, 70.0, 175.0, 1.375);
-- Expected: Foreign key constraint error
```

**Test Food-FoodLog Relationship**:
```sql
-- Test valid food log entry
INSERT INTO FoodLog (userId, foodId, quantity, mealType, date) 
VALUES (1, 1, 1.5, 'lunch', '2025-01-25');

-- Test invalid food reference (should fail)
INSERT INTO FoodLog (userId, foodId, quantity, mealType, date) 
VALUES (1, 999, 1.0, 'lunch', '2025-01-25');
-- Expected: Foreign key constraint error
```

**Expected Results**:
- [ ] Valid foreign keys insert successfully
- [ ] Invalid foreign keys are rejected
- [ ] Error messages are clear
- [ ] Data integrity is maintained

### Script 4.2: Cascade Behavior Test
**Purpose**: Verify cascade delete behavior (if implemented)

```sql
-- Test cascade behavior (if ON DELETE CASCADE is set)
-- Create test user with profile and logs
INSERT INTO User (username, password) VALUES ('testuser', 'hashedpassword');
-- Note the user ID

-- Add related data
INSERT INTO UserProfile (userId, gender, age) VALUES (last_insert_rowid(), 'male', 25);
INSERT INTO FoodLog (userId, foodId, quantity, date) VALUES (last_insert_rowid(), 1, 1.0, '2025-01-25');

-- Delete user and check if related data is handled correctly
DELETE FROM User WHERE username = 'testuser';

-- Check if related records are deleted or handled appropriately
SELECT * FROM UserProfile WHERE userId = [deleted_user_id];
SELECT * FROM FoodLog WHERE userId = [deleted_user_id];
```

**Expected Results**:
- [ ] Cascade behavior works as designed
- [ ] No orphaned records remain
- [ ] Data consistency maintained

---

## 5. Data Type Validation

### Script 5.1: Numeric Data Validation
**Purpose**: Verify numeric fields accept valid ranges

```sql
-- Test valid numeric ranges
INSERT INTO UserProfile (userId, age, weight, height, activityLevel) 
VALUES (1, 18, 40.0, 150.0, 1.2);

INSERT INTO UserProfile (userId, age, weight, height, activityLevel) 
VALUES (1, 80, 150.0, 200.0, 1.9);

-- Test edge cases
INSERT INTO Food (name, servingUnit, calories, carbs, protein, fat) 
VALUES ('Test Food', 'gram', 0, 0.0, 0.0, 0.0);

INSERT INTO Exercise (name, metsValue) 
VALUES ('Test Exercise', 0.1);
```

**Validation Tests**:
- [ ] Age accepts reasonable range (0-120)
- [ ] Weight accepts positive values
- [ ] Height accepts positive values
- [ ] Activity level accepts decimal values
- [ ] Calories accepts non-negative integers
- [ ] Macronutrients accept decimal values
- [ ] METs values accept positive decimals

### Script 5.2: Text Data Validation
**Purpose**: Verify text fields handle various inputs

```sql
-- Test text field lengths and special characters
INSERT INTO Food (name, servingUnit, calories, carbs, protein, fat) 
VALUES ('ข้าวผัดกุ้ง (Thai Fried Rice)', 'จาน', 450, 65.0, 15.0, 12.0);

INSERT INTO User (username, password) 
VALUES ('user@email.com', 'hashed_password_123');

-- Test long text
INSERT INTO Food (name, servingUnit, calories, carbs, protein, fat) 
VALUES ('Very Long Food Name That Tests Maximum Length Limits', 'portion', 100, 10.0, 5.0, 2.0);
```

**Validation Tests**:
- [ ] Thai characters stored correctly
- [ ] Special characters handled properly
- [ ] Email format usernames accepted
- [ ] Long text within reasonable limits
- [ ] Unicode support working

### Script 5.3: Date/Time Validation
**Purpose**: Verify date and timestamp handling

```sql
-- Test date formats
INSERT INTO FoodLog (userId, foodId, quantity, date) 
VALUES (1, 1, 1.0, '2025-01-25');

INSERT INTO FoodLog (userId, foodId, quantity, date) 
VALUES (1, 1, 1.0, '2024-12-31');

-- Test timestamp fields (createdAt, updatedAt)
-- These should be automatically set by Prisma
```

**Validation Tests**:
- [ ] Date format YYYY-MM-DD accepted
- [ ] Historical dates accepted
- [ ] Future dates handled appropriately
- [ ] Timestamps auto-generated correctly
- [ ] Timezone handling consistent

---

## 6. Index and Performance Validation

### Script 6.1: Index Verification
**Purpose**: Verify important indexes exist

```sql
-- Check indexes on User table
PRAGMA index_list(User);

-- Check indexes on Food table
PRAGMA index_list(Food);

-- Check indexes on log tables
PRAGMA index_list(FoodLog);
PRAGMA index_list(ExerciseLog);
```

**Expected Indexes**:
- [ ] Primary key indexes on all tables
- [ ] Unique index on User.username
- [ ] Unique index on Food.name
- [ ] Index on FoodLog.userId and date
- [ ] Index on ExerciseLog.userId and date

### Script 6.2: Query Performance Test
**Purpose**: Verify common queries perform well

```sql
-- Test user lookup performance
.timer ON
SELECT * FROM User WHERE username = 'testuser';

-- Test food search performance
SELECT * FROM Food WHERE name LIKE '%ข้าว%';

-- Test daily log query performance
SELECT * FROM FoodLog WHERE userId = 1 AND date = '2025-01-25';

-- Test join query performance
SELECT f.name, fl.quantity, fl.date 
FROM FoodLog fl 
JOIN Food f ON fl.foodId = f.id 
WHERE fl.userId = 1;
.timer OFF
```

**Performance Expectations**:
- [ ] User lookup: < 1ms
- [ ] Food search: < 10ms
- [ ] Daily log query: < 5ms
- [ ] Join queries: < 20ms

---

## 7. Data Integrity Validation

### Script 7.1: Constraint Validation
**Purpose**: Verify database constraints prevent invalid data

```sql
-- Test NOT NULL constraints
INSERT INTO User (password) VALUES ('test'); -- Should fail: username required
INSERT INTO Food (servingUnit, calories, carbs, protein, fat) VALUES ('gram', 100, 10.0, 5.0, 2.0); -- Should fail: name required

-- Test UNIQUE constraints
INSERT INTO User (username, password) VALUES ('existing_user', 'pass1');
INSERT INTO User (username, password) VALUES ('existing_user', 'pass2'); -- Should fail: duplicate username

-- Test CHECK constraints (if implemented)
INSERT INTO UserProfile (userId, age, weight, height) VALUES (1, -5, 70.0, 175.0); -- Should fail if age check exists
INSERT INTO Food (name, servingUnit, calories, carbs, protein, fat) VALUES ('Test', 'gram', -100, 10.0, 5.0, 2.0); -- Should fail if calorie check exists
```

**Expected Results**:
- [ ] NOT NULL constraints enforced
- [ ] UNIQUE constraints enforced
- [ ] CHECK constraints enforced (if implemented)
- [ ] Appropriate error messages returned

### Script 7.2: Referential Integrity Test
**Purpose**: Verify referential integrity is maintained

```sql
-- Test orphaned record prevention
DELETE FROM User WHERE id = 1; -- Should fail if UserProfile references exist
DELETE FROM Food WHERE id = 1; -- Should fail if FoodLog references exist

-- Test valid deletions
DELETE FROM FoodLog WHERE userId = 1; -- Should succeed
DELETE FROM UserProfile WHERE userId = 1; -- Should succeed
DELETE FROM User WHERE id = 1; -- Should now succeed
```

**Expected Results**:
- [ ] Cannot delete referenced records
- [ ] Can delete after removing references
- [ ] Foreign key constraints enforced
- [ ] Data consistency maintained

---

## 8. Backup and Recovery Validation

### Script 8.1: Database Backup Test
**Purpose**: Verify database can be backed up

```bash
# For SQLite database
cp "path/to/database.db" "path/to/backup/database_backup_$(date +%Y%m%d).db"

# Verify backup file exists and is not empty
dir "path/to/backup/"

# Test backup integrity
sqlite3 "path/to/backup/database_backup_$(date +%Y%m%d).db" "PRAGMA integrity_check;"
```

**Expected Results**:
- [ ] Backup file created successfully
- [ ] Backup file is not empty
- [ ] Backup passes integrity check
- [ ] Backup process is fast

### Script 8.2: Database Recovery Test
**Purpose**: Verify database can be restored from backup

```bash
# Create test data
sqlite3 database.db "INSERT INTO User (username, password) VALUES ('backup_test', 'password');"

# Create backup
cp database.db database_backup.db

# Simulate data loss
sqlite3 database.db "DELETE FROM User WHERE username = 'backup_test';"

# Restore from backup
cp database_backup.db database.db

# Verify data restored
sqlite3 database.db "SELECT * FROM User WHERE username = 'backup_test';"
```

**Expected Results**:
- [ ] Backup creation successful
- [ ] Data loss simulated
- [ ] Restore process successful
- [ ] Data integrity maintained after restore

---

## 9. Migration Validation

### Script 9.1: Migration Rollback Test
**Purpose**: Verify migrations can be rolled back safely

```bash
# Check current migration status
npx prisma migrate status

# Create a test migration
npx prisma migrate dev --name test_migration

# Rollback migration (if supported)
# Note: Prisma doesn't support automatic rollback
# Manual rollback would require custom SQL

# Reset to clean state
npx prisma migrate reset --force

# Reapply migrations
npx prisma migrate deploy
```

**Expected Results**:
- [ ] Migration status tracked correctly
- [ ] Test migrations apply successfully
- [ ] Reset process works correctly
- [ ] Reapplication restores proper state

### Script 9.2: Schema Evolution Test
**Purpose**: Verify schema changes don't break existing data

```bash
# Add test data
npx prisma db seed

# Create schema change (add optional field)
# Edit prisma/schema.prisma to add optional field

# Generate migration
npx prisma migrate dev --name add_optional_field

# Verify existing data is preserved
npx prisma studio
# Check that all existing records still exist
```

**Expected Results**:
- [ ] Schema changes apply without data loss
- [ ] Existing data remains accessible
- [ ] New fields have appropriate defaults
- [ ] Application continues to function

---

## 10. Validation Checklist

### Database Schema Validation
- [ ] Prisma schema syntax is valid
- [ ] All models are properly defined
- [ ] Relationships are correctly specified
- [ ] Data types are appropriate
- [ ] Constraints are properly implemented

### Connection and Migration
- [ ] Database connection works
- [ ] All migrations are applied
- [ ] Migration history is consistent
- [ ] Prisma client generates successfully

### Table Structure
- [ ] All required tables exist
- [ ] Column definitions match schema
- [ ] Primary keys are defined
- [ ] Foreign keys are properly set up
- [ ] Indexes exist for performance

### Data Integrity
- [ ] NOT NULL constraints enforced
- [ ] UNIQUE constraints enforced
- [ ] Foreign key constraints enforced
- [ ] CHECK constraints work (if implemented)
- [ ] Referential integrity maintained

### Performance
- [ ] Common queries perform well
- [ ] Indexes improve query performance
- [ ] Large datasets handled efficiently
- [ ] No significant bottlenecks

### Backup and Recovery
- [ ] Backup process works
- [ ] Backup files are valid
- [ ] Recovery process works
- [ ] Data integrity maintained

---

## Troubleshooting Common Issues

### Schema Validation Errors
```bash
# Fix syntax errors in schema
npx prisma format
npx prisma validate
```

### Migration Issues
```bash
# Reset migrations if corrupted
npx prisma migrate reset --force
npx prisma db push
```

### Connection Problems
```bash
# Check DATABASE_URL
echo $DATABASE_URL

# Test connection
npx prisma db pull
```

### Performance Issues
```sql
-- Analyze query performance
EXPLAIN QUERY PLAN SELECT * FROM FoodLog WHERE userId = 1;

-- Check for missing indexes
PRAGMA index_list(table_name);
```

---

## Conclusion

This validation script ensures that the HealthYou database schema is properly implemented, performant, and maintains data integrity. Regular execution of these validation steps helps maintain database health and prevents data corruption issues.

**Validation Frequency**:
- Run full validation after schema changes
- Run performance tests weekly
- Run integrity checks daily in production
- Run backup validation monthly

**Success Criteria**:
- All validation tests pass
- Performance meets requirements
- Data integrity is maintained
- Backup and recovery work correctly