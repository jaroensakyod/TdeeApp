# Phase 2 Manual Testing Scripts

**HealthYou - Lovable (Enhanced UX) Testing**  
**Version**: 1.0  
**Date**: 2025-01-25

---

## Test Environment Setup

### Prerequisites
- [ ] Phase 1 tests all passing
- [ ] Thai food database seeded
- [ ] Exercise database seeded
- [ ] DaisyUI theme implemented
- [ ] Development server running

### Test Data
```
Sample Thai Foods:
- ข้าวผัดกุ้ง: 450 calories, 1 จาน
- ส้มตำ: 120 calories, 1 จาน
- แกงเขียวหวานไก่: 280 calories, 1 ชาม
- มะม่วงข้าวเหนียว: 350 calories, 1 ที่
- ชาไทย: 150 calories, 1 แก้ว

Sample Exercises:
- วิ่งเหยาะๆ: 8.0 METs
- เดินเร็ว: 4.5 METs
- ปั่นจักรยาน: 6.0 METs
- ว่ายน้ำ: 7.0 METs
- ยกน้ำหนัก: 5.0 METs
```

---

## 1. Thai Food Database Tests

### Test 1.1: Food Search Functionality
**Objective**: Verify food search returns relevant results

**Steps**:
1. Navigate to "Add Food" page
2. Type "ข้าว" in search box
3. Observe search results
4. Try search with "กุ้ง"
5. Try search with partial match "ผัด"

**Expected Results**:
- [ ] Search returns foods containing "ข้าว" (ข้าวผัด, ข้าวเหนียว, etc.)
- [ ] Search is case-insensitive
- [ ] Partial matches work correctly
- [ ] Results display food name, image, and basic info
- [ ] Search is responsive (<1 second)

### Test 1.2: Food Selection and Logging
**Objective**: Verify user can select and log foods from database

**Steps**:
1. Search for "ข้าวผัดกุ้ง"
2. Click on the food item
3. Select quantity: "1.5 จาน"
4. Select meal type: "อาหารเที่ยง"
5. Click "Add to Log"

**Expected Results**:
- [ ] Food details displayed (calories, macros per serving)
- [ ] Quantity selector works properly
- [ ] Calories auto-calculate: 450 × 1.5 = 675 calories
- [ ] Entry saved with correct calculations
- [ ] Dashboard updates with new calories

### Test 1.3: Food Information Display
**Objective**: Verify complete nutritional information is shown

**Steps**:
1. Select any Thai food from database
2. View detailed information

**Expected Results**:
- [ ] Food image displayed (if available)
- [ ] Serving unit shown (จาน, ชาม, ลูก, แก้ว)
- [ ] Calories per serving displayed
- [ ] Macronutrients shown (carbs, protein, fat)
- [ ] Information is accurate and readable

### Test 1.4: Food Search Edge Cases
**Objective**: Verify search handles edge cases properly

**Steps**:
1. Search with empty string
2. Search with special characters "@#$%"
3. Search for non-existent food "xyz123"
4. Search with very long string (100+ characters)

**Expected Results**:
- [ ] Empty search shows all foods or helpful message
- [ ] Special characters don't break search
- [ ] No results message for non-existent foods
- [ ] Long searches handled gracefully
- [ ] No system errors or crashes

---

## 2. Exercise Database Tests

### Test 2.1: Exercise Search and Selection
**Objective**: Verify exercise search and selection works

**Steps**:
1. Navigate to "Add Exercise" page
2. Search for "วิ่ง"
3. Select "วิ่งเหยาะๆ"
4. Enter duration: "30 นาที"
5. Check calculated calories

**Expected Results**:
- [ ] Search returns relevant exercises
- [ ] Exercise details show METs value
- [ ] Duration input accepts minutes
- [ ] Calories auto-calculated using METs formula
- [ ] For 70kg user: 8.0 × 70 × 0.5 = 280 calories

### Test 2.2: METs Calculation Accuracy
**Objective**: Verify METs-based calorie calculation is correct

**Test Cases**:
```
User: 70kg, Exercise: วิ่งเหยาะๆ (8.0 METs), Duration: 30 min
Expected: 8.0 × 70 × 0.5 = 280 calories

User: 55kg, Exercise: เดินเร็ว (4.5 METs), Duration: 45 min
Expected: 4.5 × 55 × 0.75 = 185.625 ≈ 186 calories
```

**Steps**:
1. Test with different user weights
2. Test with different exercises
3. Test with various durations

**Expected Results**:
- [ ] Calculations match expected values (±2 calories)
- [ ] Calculations update when duration changes
- [ ] Different user weights produce different results

### Test 2.3: Exercise Categories
**Objective**: Verify exercises are properly categorized

**Steps**:
1. Browse exercise categories
2. Check Cardio category
3. Check Strength Training category
4. Check Sports category
5. Check Daily Activities category

**Expected Results**:
- [ ] Exercises properly grouped by category
- [ ] Category navigation works smoothly
- [ ] All categories contain relevant exercises
- [ ] Category switching is responsive

---

## 3. Enhanced UI/UX Tests

### Test 3.1: DaisyUI Theme Implementation
**Objective**: Verify DaisyUI components are properly implemented

**Steps**:
1. Navigate through all pages
2. Check buttons, forms, cards, modals
3. Test different screen sizes
4. Check color scheme consistency

**Expected Results**:
- [ ] Consistent DaisyUI styling throughout app
- [ ] Components look professional and polished
- [ ] Color scheme is cohesive
- [ ] Typography is readable and consistent
- [ ] Interactive elements have proper hover/focus states

### Test 3.2: Progress Bars and Visual Indicators
**Objective**: Verify visual progress indicators work correctly

**Steps**:
1. Log some food entries
2. Check dashboard progress bars
3. Log exercise entries
4. Verify progress updates

**Expected Results**:
- [ ] Calorie progress bar shows correct percentage
- [ ] Macronutrient progress bars (if implemented)
- [ ] Visual indicators are intuitive
- [ ] Colors indicate progress status (green=good, red=over)
- [ ] Animations are smooth

### Test 3.3: Mobile Responsiveness
**Objective**: Verify app works well on mobile devices

**Steps**:
1. Test on mobile device or browser dev tools
2. Check portrait and landscape orientations
3. Test touch interactions
4. Verify text readability

**Expected Results**:
- [ ] All content fits properly on mobile screens
- [ ] Touch targets are appropriately sized
- [ ] Navigation is mobile-friendly
- [ ] Text is readable without zooming
- [ ] Forms are easy to use on mobile

### Test 3.4: Loading States and Error Handling
**Objective**: Verify proper loading states and error messages

**Steps**:
1. Trigger loading states (search, save operations)
2. Simulate network errors
3. Test form validation errors
4. Check error message clarity

**Expected Results**:
- [ ] Loading spinners/indicators shown during operations
- [ ] Error messages are clear and helpful
- [ ] Users can recover from errors easily
- [ ] No broken states or infinite loading

---

## 4. Edit/Delete Functionality Tests

### Test 4.1: Edit Food Log Entry
**Objective**: Verify users can edit existing food logs

**Steps**:
1. Log a food entry
2. Find entry in daily log
3. Click "Edit" button
4. Change quantity from 1 to 1.5
5. Save changes

**Expected Results**:
- [ ] Edit form pre-populated with current values
- [ ] Changes save successfully
- [ ] Dashboard calories update accordingly
- [ ] Log shows updated information
- [ ] Database reflects changes

### Test 4.2: Delete Food Log Entry
**Objective**: Verify users can delete food log entries

**Steps**:
1. Log a food entry
2. Find entry in daily log
3. Click "Delete" button
4. Confirm deletion

**Expected Results**:
- [ ] Confirmation dialog appears
- [ ] Entry removed from log after confirmation
- [ ] Dashboard calories update
- [ ] Database record deleted
- [ ] No broken references

### Test 4.3: Edit Exercise Log Entry
**Objective**: Verify users can edit exercise logs

**Steps**:
1. Log an exercise entry
2. Edit duration from 30 to 45 minutes
3. Save changes

**Expected Results**:
- [ ] Exercise edit form works properly
- [ ] Calories recalculated based on new duration
- [ ] Dashboard updates correctly
- [ ] Changes persist in database

### Test 4.4: Delete Exercise Log Entry
**Objective**: Verify exercise log deletion works

**Steps**:
1. Log an exercise entry
2. Delete the entry
3. Confirm deletion

**Expected Results**:
- [ ] Entry removed from exercise log
- [ ] Dashboard exercise calories update
- [ ] Net calorie calculation updates
- [ ] Database cleaned up properly

---

## 5. Daily Log Management Tests

### Test 5.1: Daily Log View
**Objective**: Verify daily log displays all entries correctly

**Steps**:
1. Log multiple food entries across different meals
2. Log several exercise entries
3. Navigate to daily log view

**Expected Results**:
- [ ] All food entries grouped by meal type
- [ ] Exercise entries listed separately
- [ ] Total calories calculated correctly
- [ ] Entries sorted logically (by time or meal)
- [ ] Easy to scan and understand

### Test 5.2: Meal Categorization
**Objective**: Verify meal types work correctly

**Steps**:
1. Log foods for different meals:
   - อาหารเช้า (Breakfast)
   - อาหารเที่ยง (Lunch)
   - อาหารเย็น (Dinner)
   - ของว่าง (Snacks)
2. Check categorization in daily log

**Expected Results**:
- [ ] Foods appear under correct meal categories
- [ ] Meal totals calculated separately
- [ ] Categories are clearly labeled in Thai
- [ ] Easy to add foods to specific meals

### Test 5.3: Date Navigation
**Objective**: Verify users can view logs for different dates

**Steps**:
1. Log entries for today
2. Navigate to yesterday's log
3. Navigate to tomorrow's log
4. Return to today's log

**Expected Results**:
- [ ] Date picker/navigation works smoothly
- [ ] Correct data shown for each date
- [ ] Empty dates show appropriate message
- [ ] Navigation is intuitive
- [ ] Current date clearly indicated

### Test 5.4: Macronutrient Breakdown
**Objective**: Verify macronutrient calculations and display

**Steps**:
1. Log foods with known macro values
2. Check daily summary
3. Verify macro calculations

**Expected Results**:
- [ ] Carbs, protein, fat totals calculated correctly
- [ ] Percentages shown if implemented
- [ ] Visual representation (charts/bars) if available
- [ ] Totals update when entries change

---

## 6. Performance Tests

### Test 6.1: Search Performance
**Objective**: Verify search operations are fast enough

**Steps**:
1. Perform food searches with various terms
2. Measure response times
3. Test with large result sets

**Expected Results**:
- [ ] Search results appear within 1 second
- [ ] No noticeable lag during typing
- [ ] Large result sets load smoothly
- [ ] Search doesn't block other interactions

### Test 6.2: Page Load Performance
**Objective**: Verify pages load within acceptable time

**Steps**:
1. Navigate between different pages
2. Measure load times
3. Test with populated data

**Expected Results**:
- [ ] Pages load within 2-3 seconds
- [ ] Navigation feels responsive
- [ ] No significant delays
- [ ] Progressive loading if needed

### Test 6.3: Database Query Performance
**Objective**: Verify database operations are efficient

**Steps**:
1. Log multiple entries
2. Perform searches
3. Load daily logs
4. Monitor for slow queries

**Expected Results**:
- [ ] No queries take longer than 1 second
- [ ] Multiple operations don't slow down app
- [ ] Database remains responsive

---

## 7. Data Integrity Tests

### Test 7.1: Calorie Calculation Consistency
**Objective**: Verify calorie calculations remain consistent

**Steps**:
1. Log food with quantity 2
2. Edit to quantity 1
3. Check dashboard updates
4. Verify totals are correct

**Expected Results**:
- [ ] Calculations always match expected values
- [ ] No rounding errors accumulate
- [ ] Dashboard always reflects current data
- [ ] Database and UI stay in sync

### Test 7.2: Data Validation
**Objective**: Verify data validation prevents invalid entries

**Steps**:
1. Try to log negative quantities
2. Try extremely large numbers
3. Test with decimal quantities
4. Test with zero values

**Expected Results**:
- [ ] Negative values rejected
- [ ] Reasonable limits enforced
- [ ] Decimal quantities handled properly
- [ ] Zero values handled appropriately

---

## 8. User Experience Tests

### Test 8.1: First-Time User Experience
**Objective**: Verify new users can use enhanced features easily

**Steps**:
1. Create new user account
2. Try to log food using database
3. Try to log exercise using database
4. Navigate through enhanced UI

**Expected Results**:
- [ ] Features are discoverable
- [ ] Interface is intuitive
- [ ] Help text or guidance available
- [ ] No confusion about how to use features

### Test 8.2: Workflow Efficiency
**Objective**: Verify common tasks can be completed quickly

**Steps**:
1. Time how long it takes to log a meal
2. Time exercise logging process
3. Time editing an entry

**Expected Results**:
- [ ] Logging food takes <30 seconds
- [ ] Logging exercise takes <20 seconds
- [ ] Editing entries is quick and easy
- [ ] Workflows feel natural

---

## Success Criteria

**Phase 2 is considered successful when:**
- [ ] Food database search works reliably
- [ ] Exercise database with METs calculations is accurate
- [ ] DaisyUI implementation is complete and polished
- [ ] Edit/delete functionality works for all log types
- [ ] Mobile responsiveness is excellent
- [ ] Performance meets targets (<1s search, <3s page load)
- [ ] User experience is significantly improved from Phase 1
- [ ] All Phase 1 functionality still works
- [ ] No critical bugs in new features

**Ready for Phase 3 when:**
- [ ] All Phase 2 tests pass consistently
- [ ] User feedback is positive
- [ ] System is stable under normal usage
- [ ] Database performance is acceptable
- [ ] Code is ready for advanced features