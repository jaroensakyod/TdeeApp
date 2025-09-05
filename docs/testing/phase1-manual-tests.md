# Phase 1 Manual Testing Scripts

**HealthYou - Simple (Core MVP) Testing**  
**Version**: 1.0  
**Date**: 2025-01-25

---

## Test Environment Setup

### Prerequisites
- [ ] Development server running (`npm run dev`)
- [ ] Database initialized with Prisma
- [ ] Browser developer tools open
- [ ] Test data prepared

### Test Data
```
Test User 1:
- Username: testuser1
- Password: password123
- Gender: Male
- Age: 30
- Weight: 70 kg
- Height: 175 cm
- Activity Level: Moderately Active (1.55)

Test User 2:
- Username: testuser2
- Password: password456
- Gender: Female
- Age: 25
- Weight: 55 kg
- Height: 160 cm
- Activity Level: Lightly Active (1.375)
```

---

## 1. Authentication System Tests

### Test 1.1: User Registration
**Objective**: Verify user can register successfully

**Steps**:
1. Navigate to registration page
2. Fill in username: `testuser1`
3. Fill in password: `password123`
4. Click "Register" button

**Expected Results**:
- [ ] Registration form submits without errors
- [ ] User is redirected to login page or dashboard
- [ ] Success message is displayed
- [ ] User data is saved in database

**Validation**:
- Check browser network tab for successful API call
- Verify no console errors
- Check database for new user record

### Test 1.2: User Registration - Duplicate Username
**Objective**: Verify system handles duplicate usernames

**Steps**:
1. Try to register with existing username `testuser1`
2. Use different password

**Expected Results**:
- [ ] Error message displayed: "Username already exists"
- [ ] Registration form remains on screen
- [ ] No new user created in database

### Test 1.3: User Login - Valid Credentials
**Objective**: Verify user can login with correct credentials

**Steps**:
1. Navigate to login page
2. Enter username: `testuser1`
3. Enter password: `password123`
4. Click "Login" button

**Expected Results**:
- [ ] Login successful
- [ ] User redirected to dashboard
- [ ] User session established
- [ ] Navigation shows logged-in state

### Test 1.4: User Login - Invalid Credentials
**Objective**: Verify system handles incorrect credentials

**Steps**:
1. Enter username: `testuser1`
2. Enter wrong password: `wrongpassword`
3. Click "Login" button

**Expected Results**:
- [ ] Error message displayed: "Invalid credentials"
- [ ] User remains on login page
- [ ] No session established

### Test 1.5: User Logout
**Objective**: Verify user can logout successfully

**Steps**:
1. Login as `testuser1`
2. Click "Logout" button

**Expected Results**:
- [ ] User session terminated
- [ ] Redirected to login page
- [ ] Navigation shows logged-out state
- [ ] Cannot access protected pages

---

## 2. Profile Management Tests

### Test 2.1: Profile Setup - Complete Data
**Objective**: Verify user can set up complete profile

**Steps**:
1. Login as new user
2. Navigate to profile setup
3. Select Gender: `Male`
4. Enter Age: `30`
5. Enter Weight: `70`
6. Enter Height: `175`
7. Select Activity Level: `Moderately Active`
8. Click "Save Profile"

**Expected Results**:
- [ ] Profile data saves successfully
- [ ] TDEE calculation triggered automatically
- [ ] User redirected to goal selection
- [ ] No validation errors

**Manual Calculation Verification**:
```
Male BMR = 10 × 70 + 6.25 × 175 - 5 × 30 + 5
         = 700 + 1093.75 - 150 + 5
         = 1648.75
TDEE = 1648.75 × 1.55 = 2555.56 ≈ 2556 calories
```

### Test 2.2: Profile Setup - Missing Required Fields
**Objective**: Verify validation for incomplete profile

**Steps**:
1. Leave Age field empty
2. Fill other fields
3. Try to save

**Expected Results**:
- [ ] Validation error displayed
- [ ] Form does not submit
- [ ] Required field highlighted
- [ ] User remains on profile page

### Test 2.3: Profile Update
**Objective**: Verify user can update existing profile

**Steps**:
1. Login with existing profile
2. Navigate to profile edit
3. Change weight from `70` to `72`
4. Save changes

**Expected Results**:
- [ ] Profile updates successfully
- [ ] TDEE recalculated automatically
- [ ] New values displayed in dashboard
- [ ] Database updated with new values

---

## 3. TDEE Calculation Tests

### Test 3.1: TDEE Calculation - Male
**Objective**: Verify TDEE calculation accuracy for male users

**Test Data**:
- Gender: Male, Age: 30, Weight: 70kg, Height: 175cm, Activity: 1.55

**Expected TDEE**: 2556 calories

**Steps**:
1. Set up profile with test data
2. Check calculated TDEE in dashboard

**Validation**:
- [ ] TDEE matches expected calculation (±5 calories)
- [ ] Calculation updates when profile changes

### Test 3.2: TDEE Calculation - Female
**Objective**: Verify TDEE calculation accuracy for female users

**Test Data**:
- Gender: Female, Age: 25, Weight: 55kg, Height: 160cm, Activity: 1.375

**Expected Calculation**:
```
Female BMR = 10 × 55 + 6.25 × 160 - 5 × 25 - 161
           = 550 + 1000 - 125 - 161
           = 1264
TDEE = 1264 × 1.375 = 1738 calories
```

**Steps**:
1. Set up female profile with test data
2. Verify TDEE calculation

**Validation**:
- [ ] TDEE = 1738 calories (±5 calories)

---

## 4. Goal Setting Tests

### Test 4.1: Weight Loss Goal
**Objective**: Verify weight loss goal calculation

**Steps**:
1. Set up profile with TDEE = 2556
2. Select goal: "ลดน้ำหนัก"
3. Check target calories

**Expected Results**:
- [ ] Target calories = TDEE - 500 = 2056 calories
- [ ] Goal saved to user profile
- [ ] Dashboard shows correct target

### Test 4.2: Muscle Gain Goal
**Objective**: Verify muscle gain goal calculation

**Steps**:
1. Select goal: "เพิ่มกล้ามเนื้อ"
2. Check target calories

**Expected Results**:
- [ ] Target calories = TDEE + 400 = 2956 calories
- [ ] Goal reflects in dashboard

### Test 4.3: Weight Maintenance Goal
**Objective**: Verify maintenance goal calculation

**Steps**:
1. Select goal: "รักษาน้ำหนัก"
2. Check target calories

**Expected Results**:
- [ ] Target calories = TDEE = 2556 calories
- [ ] No adjustment applied

---

## 5. Dashboard Tests

### Test 5.1: Dashboard Display - New User
**Objective**: Verify dashboard shows correct initial state

**Steps**:
1. Login as user with complete profile
2. Navigate to dashboard

**Expected Results**:
- [ ] Target calories displayed correctly
- [ ] Consumed calories = 0
- [ ] Remaining calories = Target calories
- [ ] Progress indicators show 0%
- [ ] "Add Food" and "Add Exercise" buttons visible

### Test 5.2: Dashboard Updates After Logging
**Objective**: Verify dashboard updates when food/exercise logged

**Steps**:
1. Log food: "ข้าวผัด" - 500 calories
2. Return to dashboard
3. Log exercise: "วิ่ง" - 200 calories burned
4. Return to dashboard

**Expected Results**:
- [ ] Consumed calories = 500
- [ ] Exercise calories = 200
- [ ] Net calories = 500 - 200 = 300
- [ ] Remaining = Target - Net = Target - 300
- [ ] Progress bars update accordingly

---

## 6. Manual Food Logging Tests

### Test 6.1: Add Food Entry
**Objective**: Verify user can manually log food

**Steps**:
1. Click "Add Food" from dashboard
2. Enter food name: "ข้าวผัดกุ้ง"
3. Enter calories: "450"
4. Select meal type: "อาหารเช้า"
5. Click "Save"

**Expected Results**:
- [ ] Food entry saved successfully
- [ ] Redirected to dashboard or food log
- [ ] Entry appears in daily log
- [ ] Dashboard calories updated
- [ ] Database contains new food log record

### Test 6.2: Food Entry Validation
**Objective**: Verify validation for food entries

**Steps**:
1. Try to save food with empty name
2. Try to save with negative calories
3. Try to save with non-numeric calories

**Expected Results**:
- [ ] Validation errors displayed
- [ ] Form does not submit
- [ ] User guided to correct input

### Test 6.3: View Daily Food Log
**Objective**: Verify user can view logged foods

**Steps**:
1. Log multiple food entries
2. Navigate to food log view

**Expected Results**:
- [ ] All logged foods displayed
- [ ] Correct meal categorization
- [ ] Total calories calculated
- [ ] Entries sorted by time/meal

---

## 7. Manual Exercise Logging Tests

### Test 7.1: Add Exercise Entry
**Objective**: Verify user can manually log exercise

**Steps**:
1. Click "Add Exercise" from dashboard
2. Enter exercise name: "วิ่งเหยาะๆ"
3. Enter calories burned: "300"
4. Enter duration: "30 นาที"
5. Click "Save"

**Expected Results**:
- [ ] Exercise entry saved successfully
- [ ] Entry appears in daily log
- [ ] Dashboard exercise calories updated
- [ ] Net calorie calculation updated

### Test 7.2: Exercise Entry Validation
**Objective**: Verify validation for exercise entries

**Steps**:
1. Try to save exercise with empty name
2. Try to save with negative calories
3. Try to save with zero duration

**Expected Results**:
- [ ] Appropriate validation errors
- [ ] Form submission prevented
- [ ] Clear error messages

---

## 8. Data Persistence Tests

### Test 8.1: Session Persistence
**Objective**: Verify data persists across sessions

**Steps**:
1. Log food and exercise entries
2. Logout
3. Login again
4. Check dashboard and logs

**Expected Results**:
- [ ] All logged data still present
- [ ] Dashboard shows correct totals
- [ ] User profile unchanged

### Test 8.2: Browser Refresh
**Objective**: Verify data persists after page refresh

**Steps**:
1. Log some entries
2. Refresh browser page
3. Check data

**Expected Results**:
- [ ] User remains logged in
- [ ] All data still visible
- [ ] No data loss

---

## 9. Error Handling Tests

### Test 9.1: Network Error Simulation
**Objective**: Verify graceful handling of network issues

**Steps**:
1. Disconnect internet
2. Try to save food entry
3. Reconnect internet

**Expected Results**:
- [ ] Error message displayed
- [ ] User data not lost
- [ ] Retry mechanism available

### Test 9.2: Invalid Data Handling
**Objective**: Verify system handles invalid inputs

**Steps**:
1. Enter extremely large numbers
2. Enter special characters in numeric fields
3. Submit forms

**Expected Results**:
- [ ] Validation prevents submission
- [ ] Clear error messages
- [ ] No system crashes

---

## Test Execution Checklist

### Pre-Testing
- [ ] Database reset to clean state
- [ ] Development server running
- [ ] Browser cache cleared
- [ ] Test data prepared

### During Testing
- [ ] Document any bugs found
- [ ] Take screenshots of errors
- [ ] Note performance issues
- [ ] Verify all expected results

### Post-Testing
- [ ] Summarize test results
- [ ] Report critical issues
- [ ] Verify bug fixes
- [ ] Update test cases if needed

---

## Bug Report Template

```
**Bug ID**: BUG-P1-XXX
**Severity**: Critical/High/Medium/Low
**Test Case**: [Test case number]
**Description**: [What went wrong]
**Steps to Reproduce**: 
1. [Step 1]
2. [Step 2]
3. [Step 3]
**Expected Result**: [What should happen]
**Actual Result**: [What actually happened]
**Browser**: [Browser and version]
**Screenshot**: [If applicable]
**Additional Notes**: [Any other relevant info]
```

---

## Success Criteria

**Phase 1 is considered successful when:**
- [ ] All authentication tests pass
- [ ] TDEE calculations are accurate (±5 calories)
- [ ] Users can set up profiles completely
- [ ] Manual food/exercise logging works
- [ ] Dashboard displays correct information
- [ ] Data persists across sessions
- [ ] No critical bugs remain
- [ ] System handles errors gracefully

**Ready for Phase 2 when:**
- [ ] All Phase 1 tests pass consistently
- [ ] Performance is acceptable (<3 seconds load time)
- [ ] User experience is smooth
- [ ] Code is ready for database integration